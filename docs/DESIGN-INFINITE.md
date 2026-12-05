# MIRUMI Infinite — visual/product system

## Product position

MIRUMI is not a streaming clone. It is a premium **anime discovery, tracking and story-companion workspace**. The visual system deliberately borrows category-level patterns from modern media products—cinematic artwork, high-density poster rails, layered navigation and editorial landing surfaces—while keeping tracker-first actions at the center.

## Experience hierarchy

1. **Intent** — mood, search, trending and rating signals help the user decide what to open.
2. **Context** — the anime detail page exposes only the information needed to understand a title and decide whether it fits.
3. **Continuity** — library surfaces preserve exact episode progress, status, score and favorites.
4. **Understanding** — MIRUMI Guide is presented as a story workspace with explicit spoiler contracts.

## Visual language

- Near-black blue-tinted foundation instead of flat black.
- Violet/pink spectral primary accent with cyan information highlights.
- Large editorial display type using Space Grotesk; Manrope for interface/body copy.
- Hairline translucent borders, controlled blur, cinematic image vignettes and restrained glow.
- 12–34 px radius hierarchy depending on component scale.
- Poster artwork is never used raw: vignettes, gradients and content overlays maintain legibility.
- Motion is small and contextual; `prefers-reduced-motion` collapses animations and transitions.

## Major surfaces

### Home

- Full-bleed cinematic backdrop from current anime metadata.
- Discovery Pulse side panel for high-signal alternatives.
- Personalized watch-intelligence command deck when authenticated.
- Poster-backed mood deck.
- Ranked popularity rail.
- Dedicated spoiler-aware AI product showcase.

### Explore

- Editorial discovery hero with a large search field.
- Quick intent lanes plus sticky filtering controls.
- Dense six-column desktop grid with rank markers and hover context.

### Mood Match

- Mood as the primary interaction rather than genre taxonomy.
- Poster-backed mood cards with unique color frequencies.
- Recommendation lane clearly separated from the selector.

### Anime detail

- Backdrop + poster + metadata hierarchy.
- Tracking state separated into a dedicated control deck.
- AI Guide is a primary story action, not a generic chatbot link.
- Related-title discovery based on the first available category.

### Library

- Personal command/dashboard framing.
- Continue-watching visual queue.
- Status tabs, progress editing, scoring and favorites preserved.

### AI Guide

- Three spoiler modes explained before the user enters a thread.
- Search-first title selection.
- Conversation console demonstrates the product contract without impersonating a configured AI provider.

## Responsive behavior

- Desktop: cinematic split layouts and 5–6 column poster density.
- Tablet: reduced split views and 4-column catalog density.
- Phone: two-column poster grid, stacked detail/control surfaces, compact top navigation and persistent bottom app navigation.

## External assets

No anime artwork is bundled in the repository. Posters and backdrops are loaded through the configured metadata service at runtime. Google Fonts are optional network resources with system fallbacks.
