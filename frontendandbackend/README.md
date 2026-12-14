# Frontend + Backend Quotes

A small full-stack exercise: an Express server exposes a list of quotes at `/api/quotes`, and a React app fetches and renders them.

The point of the task was connecting a Vite frontend to a separate backend without running into CORS, using Vite's dev proxy.

## Stack

- **Frontend:** React 19, Vite, React Router, Axios
- **Backend:** Node.js, Express 5

## Structure

```
frontendandbackend/
├── backend/
│   └── server.js          # Express server, GET /api/quotes
└── frontend/
    ├── vite.config.js     # proxies /api to localhost:3000
    └── src/
        ├── App.jsx        # routes
        └── pages/
            ├── Home.jsx   # landing page with link to /quotes
            └── Quotes.jsx # fetches and lists quotes
```

## Running locally

Both servers need to run at the same time.

**Backend** (port 3000)

```bash
cd backend
npm install
npm start
```

**Frontend** (Vite dev server)

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`) and go to **Quotes**.

## API

| Method | Endpoint      | Description                          |
| ------ | ------------- | ------------------------------------ |
| GET    | `/api/quotes` | Returns 10 quotes as `{ id, title, quote }` |

## How the connection works

The frontend calls `/api/quotes` with a relative URL. In development, `vite.config.js` forwards any `/api` request to `http://localhost:3000`, so the browser only ever talks to the Vite origin and no CORS setup is needed.

This proxy only exists in the dev server. A production deployment would need either a reverse proxy in front of both, or CORS enabled on the backend with an absolute API URL on the frontend.

## Notes

- Quotes are hardcoded in `server.js`; there is no database.
- The backend reads `PORT` from the environment and defaults to 3000. The Vite proxy target is fixed at 3000, so change both if you change it.
- `cors` is listed in both `package.json` files but isn't used, since the proxy makes it unnecessary here.
