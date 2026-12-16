# Database and migrations

The application records are stored in SQLite at `data/app.sqlite` using `better-sqlite3`. On first startup the server creates the `records`, `app_meta`, and `schema_migrations` tables and records schema version 1. The initial sample data is inserted once; deleting every record does not reseed it.

## Setup

```bash
npm install
npm start
```

Back up `data/app.sqlite` before upgrades. The database is created automatically at runtime. The authentication user registry currently remains in `data/users.json`; it is not yet migrated into SQLite.

For deployment, use persistent disk storage and keep the `data/` directory private. Do not commit the database or user file.
