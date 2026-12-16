# Relay Chat — Real-Time Chat Application

A full-stack chat portfolio application with REST APIs and live WebSocket messaging.

## Features
- Responsive chat and channel interface
- Live room using WebSockets at `/ws`
- Persisted messages and REST message CRUD/search
- SQLite message storage
- Register/login interface with bearer-token storage
- Optional authentication for REST and WebSocket sessions
- Message validation and visible connection/error states

## Run locally
Requirements: Node.js 20+ and npm.

```bash
npm install
npm test
npm start
```

Open http://localhost:3000. The WebSocket endpoint is `ws://localhost:3000/ws`.

## API and WebSocket
- `GET /api/health`
- `GET /api/messages?q=keyword`
- `GET /api/messages/:id`
- `POST /api/messages`
- `PATCH /api/messages/:id`
- `DELETE /api/messages/:id`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`

When authentication is enabled, a WebSocket client sends an initial JSON packet: `{"type":"auth","token":"YOUR_TOKEN"}`.

## Authentication and storage
Authentication is optional by default. To require authentication, set `AUTH_REQUIRED=true` and provide a random `SESSION_SECRET` of at least 32 characters.

Bash:
```bash
AUTH_REQUIRED=true SESSION_SECRET="replace-with-a-random-secret-at-least-32-chars" npm start
```

PowerShell:
```powershell
$env:AUTH_REQUIRED="true"
$env:SESSION_SECRET="replace-with-a-random-secret-at-least-32-chars"
npm start
```

Messages use SQLite in `data/app.sqlite`; account hashes are stored in `data/users.json`.

## Scope
This is a portfolio real-time messaging MVP, not a hardened public chat service. Add HTTPS/WSS, rate limiting, moderation, abuse controls and production monitoring before public deployment.

## Stack
HTML · CSS · Vanilla JavaScript · Node.js · WebSocket (`ws`) · SQLite

## License
MIT
