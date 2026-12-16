# Relay Chat

Local-first real-time chat interface demo

A responsive chat UI with multiple channels, message composer, timestamps and local message persistence. This is a browser-local demo, not a networked multi-user service.

## Features
- Responsive single-page interface
- Create and delete records
- Search/filter records
- Persistent browser storage using localStorage
- Resettable sample data
- Accessible labels and live status feedback

## Run locally
No build step or dependencies are required.

1. Clone this repository.
2. Open `index.html` in a modern browser.

For local development, you can also run a static server:

```bash
python -m http.server 8000
```

Then visit http://localhost:8000.

## Scope and limitations
This is a functional browser-side MVP. It does not include a hosted backend, multi-user synchronization, authentication, or payment processing. Sample data is fictional and stored only in the current browser.

## Tech
HTML5 · CSS3 · Vanilla JavaScript

## License
MIT
