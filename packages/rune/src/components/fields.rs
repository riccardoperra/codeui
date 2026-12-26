#![doc = include_str!("../../docs/fields.md")]

mod calendar;
mod date_time;
mod file_field;
mod number;
mod otp_field;
mod password_input;
mod search;
mod text_area;

pub use file_field::{FileError, FileField, FileFieldState, FileItem, FileRejection};
pub use otp_field::OtpField;
pub use password_input::PasswordInput;
pub use text_area::TextArea;

use crate::{Density, Theme, tokens::*};
use rune::{Cursor, El, Icon, TextStyle, icon, row};

fn tabular(style: TextStyle) -> TextStyle {
    style.features("'cv02' 1, 'cv03' 1, 'cv04' 1, 'cv11' 1, 'tnum' 1")
}

fn field_box(theme: &Theme) -> El {
    row()
        .w_full()
        .h(theme.control_height())
        .center_y()
        .fill(theme.field)
        .radius(theme.radius(RADIUS_MD))
        .focus_visible_within_ring(FOCUS_WIDTH, FOCUS_OFFSET, theme.focus)
}

fn action_size(theme: &Theme) -> f32 {
    match theme.density {
        Density::Touch => theme.control_height(),
        _ => HEIGHT_XS,
    }
}

// Rune's headless builders supply the action's key, label and handlers.
fn field_icon(theme: &Theme, glyph: &'static Icon, disabled: bool) -> El {
    let size = action_size(theme);
    let ink = if disabled {
        theme.disabled
    } else {
        theme.muted
    };
    let face = row()
        .size(size, size)
        .center()
        .radius(theme.radius(RADIUS_NAV))
        .focus_ring(FOCUS_WIDTH, -FOCUS_WIDTH, theme.focus)
        .child(icon(glyph, SPACE_4).color(ink).a11y_hidden());
    if disabled {
        face
    } else {
        theme
            .hover_fill(face, theme.field_hover)
            .cursor(Cursor::Pointer)
            .press_fill(theme.neutral_active)
    }
}
