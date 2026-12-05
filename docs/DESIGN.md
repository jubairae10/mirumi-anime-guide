# Design system

## Direction

MIRUMI borrows broad interaction patterns familiar from premium media products—cinematic imagery, horizontally scrollable poster rails, dark surfaces, strong content hierarchy—but does not reproduce another service's layout or branding.

The application is **tracker-first**, not player-first. Primary actions therefore read as:

- Match my mood
- Explore anime
- Add to list
- Update episode
- Ask AI Guide

There is no prominent "Watch now" player action.

## Visual tokens

- Background: near-black `#09090b`
- Primary accent: violet `#a855f7`
- Secondary accent: pink `#ff4d8d`
- Information accent: cyan `#38bdf8`
- Radius system: 9 / 11 / 14 / 18 / 28 px
- Borders: translucent white rather than large drop shadows
- Typography: system UI stack for consistent rendering and no external font dependency

## Responsive behavior

- Desktop: full navigation, six-column catalog grid, large backdrop composition
- Tablet: reduced rail/card widths, two-column mood grid
- Phone: mobile drawer navigation, two-column poster grid, stacked detail layout and full-width chat panel
