# Security notes

## Implemented in the reference MVP

- Django password hashing and password validators
- Token-authenticated private library and AI endpoints
- Server-side ownership filtering: a user can only access their own tracking entries and chat threads
- Server-side progress and score validation
- External provider calls happen from the backend
- OpenAI key never enters the browser
- DRF request throttling
- AI Guide-specific tighter throttle
- clickjacking denial and MIME sniffing protection
- no secrets committed in `.env.example`

## Production hardening required

- Replace long-lived localStorage token strategy if your threat model requires HttpOnly cookie/session authentication
- email verification, password reset and account recovery
- rate limiting backed by Redis rather than per-process memory
- HTTPS/HSTS and secure-cookie flags
- audit logging for authentication-sensitive events
- user data deletion/export flow
- privacy policy and chat retention policy
- provider outage/fallback handling
- content moderation/abuse monitoring for public community features if added later

## AI spoiler limitation

Prompt instructions reduce spoiler risk but cannot guarantee zero mistakes. A production version should expose a spoiler-report action and consider answer post-processing/evaluation for high-risk spoiler modes.
