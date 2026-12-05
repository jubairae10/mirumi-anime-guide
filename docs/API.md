# API overview

All endpoints are prefixed with `/api`.

## Public anime metadata

- `GET /api/anime/trending/?limit=20`
- `GET /api/anime/top-rated/?limit=20`
- `GET /api/anime/?q=monster&category=psychological&sort=-averageRating`
- `GET /api/anime/moods/`
- `GET /api/anime/mood/cozy/`
- `GET /api/anime/{kitsu_id}/`

## Authentication

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`
- `GET /api/auth/me/`

Authenticated requests use:

```http
Authorization: Token <token>
```

## Library

- `GET /api/library/`
- `POST /api/library/upsert/`
- `PATCH /api/library/{id}/`
- `DELETE /api/library/{id}/`
- `GET /api/library/stats/`

`upsert` is keyed by the authenticated user + external anime ID, preventing duplicate rows for the same title.

## AI Guide

- `POST /api/guide/chat/`
- `GET /api/guide/threads/`

Example request:

```json
{
  "anime_id": "7442",
  "anime_title": "Example Anime",
  "synopsis": "Provider synopsis...",
  "spoiler_mode": "progress",
  "episode_limit": 12,
  "question": "Why did the character react that way?"
}
```
