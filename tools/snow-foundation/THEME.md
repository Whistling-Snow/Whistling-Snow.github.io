# Snow Foundation / Theme 05

Semantic CSS tokens, not a fixed brand skin. Default values preserve Chronos's existing appearance. Products may override tokens in their own stylesheet after theme.css, or on an isolated container. Use semantic roles instead of raw colors for newly built components; product-specific palette, type and spacing remain independent.

- Canvas, surface, text, muted, accent, divider, danger and control border.
- UI font stack, base size/line-height, control/card/dialog corner radii.
- Feedback semantic backgrounds; Motion 04 owns timing tokens.
- Chronos maps existing --ink, --muted, --blue, --line, --paper, --bg and --red onto the shared palette. Main controls/cards and basic dialog surfaces consume shared tokens. Keep current colors and sizes; do not introduce automatic dark mode or change timetable color mapping.
- Inline canonical CSS for offline HTML. No JavaScript, account settings or network calls.
- Not a complete theme switcher: legacy CSS, course-specific colors, comparison layout and install dialog still have local styles. Review contrast for each new product/theme and avoid applying a global palette blindly to artwork. User-facing dark mode or alternate skins require separate design and testing.
