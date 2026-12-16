# REST API

Base URL: `http://localhost:3000`

- `GET /api/health` health check
- `GET /api/messages?q=term` list/search
- `GET /api/messages/:id` retrieve one
- `POST /api/messages` create; required fields: `channel`, `author`, `text`
- `PATCH /api/messages/:id` partial update
- `DELETE /api/messages/:id` delete

Run `npm start` and `npm test`. Data persists in a local JSON file under `data/`. This is a development API: authentication, authorization, rate limiting, and production database support are not implemented yet. Do not expose it publicly as-is.
