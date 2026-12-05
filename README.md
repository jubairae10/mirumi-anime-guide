# MIRUMI

A full-stack anime **discovery + recommendation + watch-tracking + spoiler-aware AI guide** reference application.

MIRUMI intentionally does **not** stream, download, host, or proxy anime video. The product is for finding titles, tracking progress, keeping a watchlist, and discussing anime with an AI assistant.

## What is included

- Cinematic dark anime UI with full-bleed metadata artwork
- Browse/search by title and genre
- Popular and top-rated discovery rails
- Mood Match recommendations
- Anime detail pages with synopsis, rating, year, episode count and categories
- User registration/login with DRF token authentication
- Personal watch library with statuses: planned / watching / completed / paused / dropped
- Episode progress, favorites, 0–10 personal score and notes-ready data model
- Library statistics
- Spoiler-aware AI Guide with three modes:
  - no spoilers
  - only up to the user's tracked episode
  - full spoilers allowed
- AI chat history stored per user/title
- Kitsu public API proxy with server-side caching
- SQLite quick-demo mode and PostgreSQL-ready settings
- Backend unit/API tests and a verification script

## Architecture

```text
React + Vite
     |
     | /api (Vite dev proxy)
     v
Django REST Framework
  |              |
  |              +--> OpenAI Responses API (optional API key)
  |
  +--> Kitsu public anime metadata API
  |
  +--> SQLite quick demo / PostgreSQL production-ready
       (accounts, watch progress, ratings, chat history)
```

The external anime provider is used as a live metadata source, **not** as our database backup. MIRUMI stores only the user's tracking data plus the minimal title snapshot needed to render their library.


## MIRUMI Infinite visual edition

This archive includes the second-generation product interface: a cinematic discovery home, ranked poster rails, a mood-first recommendation deck, premium anime detail workspace, personal library command center, and a redesigned spoiler-aware AI Guide. The tracking/API architecture is unchanged; the upgrade is intentionally frontend-first so visual work does not destabilize persisted user data.

The interface uses **Manrope** and **Space Grotesk** from Google Fonts when the browser has network access, with system-font fallbacks when it does not. Anime artwork remains runtime metadata-provider content rather than bundled copyrighted media.

## Quick start on Ubuntu

Requirements: Python 3.11+ and Node.js 20+.

```bash
./scripts/bootstrap.sh
./scripts/quick_demo.sh
```

Then open:

- App: `http://127.0.0.1:5173`
- Django API: `http://127.0.0.1:8000`
- Django admin: `http://127.0.0.1:8000/django-admin/`

Local demo login:

```text
demo@mirumi.local
MirumiDemo!26
```

The demo credential exists only to make local evaluation fast. Do not use it in production.

## Enable the real AI Guide

The product runs without an AI key, but the chat will clearly identify itself as an offline demo response. To enable real anime Q&A, edit `.env`:

```env
OPENAI_API_KEY=your_project_api_key
OPENAI_MODEL=gpt-6.2-sol
```

Restart `./scripts/quick_demo.sh` afterwards.

The API key is read only by Django. It is never sent to the React frontend.

## PostgreSQL

The quick demo deliberately uses SQLite so the project can be evaluated with one command. For PostgreSQL, edit `.env`:

```env
DB_ENGINE=postgres
POSTGRES_DB=mirumi
POSTGRES_USER=mirumi
POSTGRES_PASSWORD=your_password
POSTGRES_HOST=127.0.0.1
POSTGRES_PORT=5432
```

Then run migrations normally:

```bash
source .venv/bin/activate
python backend/manage.py migrate
```

## Verification

```bash
./scripts/verify.sh
```

When all dependencies are installed this performs:

- Python compilation
- shell syntax checks
- Django system check
- migration drift check
- backend tests
- Vite production build

## Data / artwork policy

MIRUMI does not bundle third-party anime posters, banners, video, subtitles or episode files inside the repository. Poster and cover URLs are returned at runtime by the connected metadata provider. This keeps the repository focused on application code rather than redistributing anime assets.

Kitsu API documentation: `https://hummingbird-me.github.io/api-docs/`

Before a public/commercial launch, review the provider's current terms and artwork/data rights for your exact use case. Provider terms can change independently of this project.

## AI safety / spoiler model

The backend creates a per-request spoiler contract. In **progress mode**, the current episode number is explicitly included in the model instructions and later events are prohibited. This is a guardrail, not a mathematical guarantee: model output should still be treated as AI-generated and users should be able to report spoiler mistakes in a production version.

## Project docs

- `docs/PRODUCT.md`
- `docs/ARCHITECTURE.md`
- `docs/API.md`
- `docs/DESIGN.md`
- `docs/SECURITY.md`
- `docs/ROADMAP.md`

## Important production work still required

This is a strong functional MVP/reference implementation, not a production launch package. A real public launch should still add email verification/password reset, production secrets management, HTTPS, persistent shared cache, database backups, observability, provider-term review, privacy/retention policy, abuse controls, and deployment-specific configuration.
