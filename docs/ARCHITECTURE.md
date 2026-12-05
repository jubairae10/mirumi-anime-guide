# Architecture

## Components

### React frontend

Owns presentation and user interaction. All authenticated requests use a DRF token stored in localStorage for this reference implementation. A production hardening pass should consider an HttpOnly cookie/session design depending on deployment topology and threat model.

### Django REST backend

Acts as the trust boundary. It owns authentication, tracking state, AI calls, external-provider proxying, throttling and validation. External API keys never enter the browser bundle.

### Kitsu adapter

`metadata_api/kitsu.py` normalizes Kitsu JSON:API resources into a frontend-specific shape. The frontend is therefore not tightly coupled to Kitsu's wire format. A future provider migration only requires replacing this adapter/API layer.

### User database

Only user-owned application state is persisted: authentication, tracking entries and AI chat history. Anime records are not mass-ingested.

### AI provider adapter

`guide/services.py` builds a spoiler contract and calls the OpenAI Responses API only when a server-side key is configured. The UI remains usable without a key.

## Scale path

For a larger deployment:

- PostgreSQL instead of SQLite
- Redis for shared metadata cache + throttling
- background worker for optional recommendation pre-computation
- CDN only for first-party static assets
- Sentry/OpenTelemetry or equivalent observability
- stricter account/session security
- provider caching that respects upstream terms and cache headers
