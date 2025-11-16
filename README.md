# Peer Project Hub — Server

This is a minimal Express + MongoDB backend for the Peer Project Hub MVP.

Quick start

1. Copy `.env.example` to `.env` and fill values (at least `MONGO_URI`).
2. Install dependencies:

```powershell
cd server; npm install
```

3. Run in development:

```powershell
npm run dev
```

API endpoints
- `GET /api/projects` — list projects
- `POST /api/projects` — create project (requires Authorization header)
- `GET /api/projects/:id` — get single project + comments
- `PUT /api/projects/:id` — update project (owner only)
- `DELETE /api/projects/:id` — delete project (owner only)
- `POST /api/projects/:id/comments` — add a comment (requires Authorization)

Auth
- This project uses Firebase Authentication on the frontend. The server expects an `Authorization: Bearer <idToken>` header.
- For local development you can omit a header; the middleware sets `req.user.uid = 'dev-uid'` when `NODE_ENV !== 'production'`.

