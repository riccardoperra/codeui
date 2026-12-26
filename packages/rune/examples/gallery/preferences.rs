use super::{BACKDROPS, PADDING, PALETTES, SAMPLES, STEP, Studio};
use codeui_rune::rune::{
    self,
    prefs::{Prefs, PrefsError},
    rune_json::{Value, json},
};

const KEY: &str = "studio";

impl Studio {
    pub(super) fn load() -> Self {
        if rune::is_headless() {
            return Self::default();
        }
        Self::restore(Prefs::open("dev.codeui.snippet-studio"))
    }

    fn restore(prefs: Prefs) -> Self {
        let mut s = Self {
            prefs,
            ..Self::default()
        };
        let Some(v) = s.prefs.get::<Value>(KEY) else {
            return s;
        };
        if let Some(i) = SAMPLES
            .iter()
            .position(|sample| Some(sample.filename) == v["sample"].as_str())
        {
            s.change_sample(i);
        }
        if let Some(i) = BACKDROPS
            .iter()
            .position(|name| Some(*name) == v["backdrop"].as_str())
        {
            s.backdrop = i;
        }
        if let Some(i) = PALETTES
            .iter()
            .position(|(name, ..)| Some(*name) == v["palette"].as_str())
        {
            s.palette = i;
        }
        if let Some(n) = v["padding"].as_f64().map(|n| n as f32)
            && PADDING.contains(&n)
            && n % STEP == 0.
        {
            s.padding = n;
        }
        s.dark = v["dark"].as_bool();
        s.header = v["header"].as_bool().unwrap_or(s.header);
        s.lines = v["lines"].as_bool().unwrap_or(s.lines);
        s
    }

    pub(super) fn save(&mut self) -> Result<(), PrefsError> {
        let v = json!({
            "sample": SAMPLES[self.sample].filename,
            "palette": PALETTES[self.palette].0,
            "backdrop": BACKDROPS[self.backdrop],
            "dark": self.dark,
            "padding": self.padding,
            "header": self.header,
            "lines": self.lines,
        });
        self.prefs.set(KEY, &v)
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn restores_settings_without_storing_the_edited_file_name() {
        let mut s = Studio {
            backdrop: 2,
            padding: 60.,
            palette: 1,
            header: false,
            lines: false,
            dark: Some(true),
            ..Studio::default()
        };
        s.change_sample(1);
        s.filename = rune::TextEdit::new("unpublished.ts");
        s.save().unwrap();
        let restored = Studio::restore(s.prefs);
        assert_eq!(restored.sample, 1);
        assert_eq!(restored.filename.text, SAMPLES[1].filename);
        assert_eq!(
            (restored.palette, restored.backdrop, restored.padding),
            (1, 2, 60.)
        );
        assert_eq!(restored.dark, Some(true));
        assert!(!restored.lines && !restored.header);
    }

    #[test]
    fn invalid_settings_fall_back_individually() {
        let mut prefs = Prefs::memory();
        prefs
            .set(
                KEY,
                &json!({"sample":"removed", "padding":41, "lines":false}),
            )
            .unwrap();
        let restored = Studio::restore(prefs);
        assert_eq!(restored.padding, Studio::default().padding);
        assert_eq!(restored.filename.text, SAMPLES[0].filename);
        assert_eq!(restored.dark, None);
        assert!(!restored.lines);
    }
}
