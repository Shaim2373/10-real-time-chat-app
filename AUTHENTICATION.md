# API Authentication

Register and login are available through the REST API.

- `POST /api/auth/register` with JSON `{"email":"you@example.com","password":"at-least-10-characters"}`
- `POST /api/auth/login` with the same fields; returns a signed bearer token.
- `GET /api/auth/me` with `Authorization: Bearer TOKEN`.
- Set `AUTH_REQUIRED=true` to require a valid bearer token for resource CRUD routes.
- Set a strong random `SESSION_SECRET` before deployment. The development fallback is not safe for production.

Passwords are stored as salted scrypt hashes in `data/users.json`. Keep that file private. Tokens expire after 24 hours. Use HTTPS, rate limiting, secure secret management, and account recovery controls before public deployment.
