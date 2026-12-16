# Relay Chat — Real-Time Chat Application

A local-first chat interface plus a separately testable Node.js REST and WebSocket backend.

## Browser UI
- Channel-based chat layout and message composer
- Local message history and browser-local demo interactions

The browser UI currently stores messages in localStorage; it is **not yet connected to the WebSocket backend**.

## Backend
- REST message CRUD and search at `/api/messages`
- WebSocket endpoint at `/ws` for live message delivery
- SQLite message persistence
- Optional bearer-token authentication for REST and WebSocket connections
- Health endpoint at `/api/health`

Auth endpoints: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.

## Run and test
Requirements: Node.js 20+ and npm.

```bash
npm install
npm test
npm start
```

Open http://localhost:3000. WebSocket clients connect to `ws://localhost:3000/ws`.

To require authentication, set a random `SESSION_SECRET` of at least 32 characters and `AUTH_REQUIRED=true`. Authenticated WebSocket clients must send an initial JSON packet: `{"type":"auth","token":"YOUR_TOKEN"}`.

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

Credentials are stored in `data/users.json`; messages use SQLite in `data/app.sqlite`.

## Limitations
The browser UI is not yet wired to the REST/WebSocket backend. Auth is optional unless enabled. This is a portfolio prototype, not a hardened public chat service.

## Stack
HTML · CSS · Vanilla JavaScript · Node.js · WebSocket (`ws`) · SQLite

## License
MIT
