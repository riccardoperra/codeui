---
"@codeui/solid": patch
"@codeui/styles": patch
---

Match the motion of `AlertDialog`, `ContextMenu`, `Menubar`, `NavigationMenu`, `Drawer`, and `Collapsible` to Inkstone's existing components.

Menus scale and fade from their anchor, while `NavigationMenu` animates its shared viewport and swaps menus in place. `AlertDialog` fades its scrim with the panel, `Drawer` uses Sheet timing, and `Collapsible` expands where the browser supports height interpolation. Keyboard actions stay instant, and reduced motion keeps fades.
