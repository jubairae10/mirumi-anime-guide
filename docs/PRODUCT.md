# Product brief

## Product statement

MIRUMI helps an anime fan answer four questions:

1. **What should I watch next?** — search, popular/top-rated discovery, and mood-based recommendations.
2. **What was I watching?** — personal watchlist and precise episode progress.
3. **What did I think of it?** — status, favorite, personal score, and a data model ready for notes.
4. **What did that scene mean?** — a title-aware AI guide with an explicit spoiler boundary.

## Explicit non-goals

- No anime video hosting or streaming.
- No piracy links.
- No subtitle or episode-file distribution.
- No attempt to reproduce Crunchyroll, AniWatch, Netflix, or another product pixel-for-pixel.
- No mass copy of an external anime database into our own database.

## MVP user journey

```text
Home
  -> discover a title
  -> open anime detail
  -> add to Plan to Watch / Watching
  -> increment episode progress
  -> later open My List and continue
  -> ask AI Guide a question at the current progress boundary
```

## Recommendation model

MVP Mood Match is intentionally explainable. Human-readable moods map to broad anime categories, then the metadata provider returns highly rated candidates. A future version can rank based on the user's completed titles, scores, drop history and category affinity.
