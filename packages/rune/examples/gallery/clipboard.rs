//! Off-thread image encoding and the clipboard write lifecycle.
use super::Studio;
use codeui_rune::rune::{
    ClipboardContent, ClipboardImage, LiveRegion, SubtreeCaptureOptions, Tx, task,
};

#[derive(Default)]
pub(super) enum CopyState {
    #[default]
    Ready,
    Capturing,
    Encoding(task::Reply<Option<ClipboardImage>>),
    Writing,
    Copied(f64),
    Failed,
}

impl CopyState {
    pub(super) fn busy(&self) -> bool {
        matches!(self, Self::Capturing | Self::Encoding(_) | Self::Writing)
    }

    pub(super) fn label(&self) -> &'static str {
        match self {
            Self::Ready => "Copy image",
            Self::Capturing | Self::Encoding(_) | Self::Writing => "Copying…",
            Self::Copied(_) => "Copied",
            Self::Failed => "Retry copy",
        }
    }
}

impl Studio {
    pub(super) fn copy_image(&mut self, tx: &mut Tx) {
        if self.copy.busy() {
            return;
        }
        self.copy = CopyState::Capturing;
        tx.capture_subtree_with(
            "artwork",
            SubtreeCaptureOptions::new().scale(2.),
            |s: &mut Studio, pixels, tx| {
                let Ok(pixels) = pixels else {
                    s.copy_done(false, tx);
                    return;
                };
                match task::spawn_reply("encode snippet", s.wake.clone(), move || {
                    ClipboardImage::from_png(pixels.to_png().ok()?)
                }) {
                    Ok(job) => s.copy = CopyState::Encoding(job),
                    Err(_) => s.copy_done(false, tx),
                }
            },
        );
    }

    pub(super) fn poll_copy(&mut self, tx: &mut Tx) -> bool {
        match &mut self.copy {
            CopyState::Encoding(job) => {
                let Some(result) = job.take() else {
                    return false;
                };
                let Ok(Some(image)) = result else {
                    self.copy_done(false, tx);
                    return true;
                };
                self.copy = CopyState::Writing;
                tx.copy_rich_then(
                    ClipboardContent::default().with_image(image),
                    |s: &mut Studio, result, tx| s.copy_done(result.is_ok(), tx),
                );
                false
            }
            CopyState::Copied(until) if tx.clock() >= *until => {
                self.copy = CopyState::Ready;
                true
            }
            _ => false,
        }
    }

    fn copy_done(&mut self, ok: bool, tx: &mut Tx) {
        if ok {
            let until = tx.clock() + 2.;
            self.copy = CopyState::Copied(until);
            tx.wake_at(until);
            tx.announce("Image copied", LiveRegion::Polite);
        } else {
            self.copy = CopyState::Failed;
            tx.announce("Could not copy image", LiveRegion::Assertive);
        }
    }
}
