# Frontend + Backend Quotes

A small full-stack exercise. An Express server serves a list of quotes at `/api/quotes`. A React (Vite) app fetches them and shows them on a `/quotes` page.

The goal was to understand how a frontend and a backend, running as two separate servers, talk to each other during development. This README explains the decisions behind each piece.

## Running it

Both servers must be running.

```bash
# terminal 1: backend on port 3000
cd backend
npm install
npm start

# terminal 2: frontend on port 5173
cd frontend
npm install
npm run dev
```

Open the URL Vite prints, then click **Quotes**.

## Project layout

```
backend/
  server.js            Express server with one route
  package.json
frontend/
  vite.config.js       dev server config, including the proxy
  package.json
  src/
    main.jsx           mounts React, wraps the app in BrowserRouter
    App.jsx            defines the routes
    pages/Home.jsx     "/" page
    pages/Quotes.jsx   "/quotes" page, fetches and renders the data
```

**Why two folders with two `package.json` files?** They are two independent programs. The backend runs on Node and needs `express`. The frontend gets bundled for the browser and needs `react` and `vite`. Keeping them separate means each has its own dependencies, its own `node_modules`, and can be deployed on its own.

## The request flow

1. The browser loads the React app from the Vite dev server (`localhost:5173`).
2. Navigating to `/quotes` renders `Quotes.jsx`. React Router handles this in the browser; no request goes to any server.
3. `Quotes.jsx` calls `axios.get("/api/quotes")`.
4. The request goes to `localhost:5173`, since the URL is relative. Vite sees the `/api` prefix and forwards it to `localhost:3000`.
5. Express matches `GET /api/quotes` and sends back the array.
6. Vite passes the response back to the browser, and the component stores it in state and renders it.

## Why the API path is `/api/quotes`

Two things in this project could both be called "quotes":

- `/quotes` is a **page**, defined in React Router, rendered in the browser.
- `/api/quotes` is **data**, served by Express.

The `/api` prefix keeps them apart. Without it, both would share the same URL and nothing could tell whether a request to `/quotes` wants the page or the JSON.

The prefix also makes the proxy rule a single line. Vite needs some way to decide which requests belong to the backend; "starts with `/api`" is the simplest rule. Everything else stays with Vite.

It is also a common convention, and it leaves room to add versions later (`/api/v1/quotes`) without touching frontend routes.

## What a proxy is, and why we use one

A proxy is a middleman. The browser sends a request to one address, and the middleman forwards it to another address and relays the reply.

Here, the Vite dev server is the middleman:

```
browser  ->  Vite (5173)  ->  Express (3000)
browser  <-  Vite (5173)  <-  Express (3000)
```

**The problem it solves: CORS.** Browsers enforce the same-origin policy. An origin is protocol + domain + port, so `localhost:5173` and `localhost:3000` are different origins. If the React app called `http://localhost:3000/api/quotes` directly, the browser would send the request but refuse to let the page read the response, unless Express sent an `Access-Control-Allow-Origin` header allowing it. That error is the familiar "blocked by CORS policy" message.

There are two ways around it:

1. **Enable CORS on the backend** (the `cors` npm package) and call the full `http://localhost:3000/...` URL from the frontend.
2. **Use a proxy**, so the browser only talks to one origin.

The proxy works because the same-origin policy only applies to browsers. When Vite forwards the request to Express, that is a server talking to a server, and no check happens. From the browser's point of view, everything came from `localhost:5173`.

Other benefits of the proxy:

- The frontend uses relative URLs (`/api/quotes`) instead of hardcoding `http://localhost:3000`. The same code works whatever the backend's address is.
- It mimics production, where one domain usually serves both the site and the API.

## Why the proxy is in `vite.config.js`, not `package.json`

```js
// frontend/vite.config.js
export default defineConfig({
  server: {
    proxy: {
      '/api': 'http://localhost:3000/'
    }
  },
  plugins: [react()],
})
```

`package.json` holds project metadata: name, scripts, dependencies. It is not where Vite reads its settings. Vite's configuration lives in `vite.config.js`, and the proxy is a dev-server setting, so it goes under `server.proxy`.

Some tutorials show `"proxy": "http://localhost:3000"` inside `package.json`. That is a Create React App feature, and CRA is the tool that reads it. Vite ignores it, so the same line in a Vite project does nothing.

The rule `'/api': 'http://localhost:3000/'` means: any request whose path starts with `/api` is forwarded to `http://localhost:3000`, with the path kept. `/api/quotes` becomes `http://localhost:3000/api/quotes`. That is why the Express route is defined as `/api/quotes` and not `/quotes`: the prefix is not stripped.

The proxy only exists in `npm run dev`. After `npm run build`, there is no Vite dev server, so a deployment needs its own answer (see below).

## Backend notes (`server.js`)

- `"type": "module"` in `package.json` lets the file use `import express from "express"`. Without it, Node expects the older `require()` syntax (the commented-out line at the top of `server.js`).
- `app.get("/api/quotes", handler)` registers a route that only responds to GET requests at that exact path.
- `res.send(quotes)` with an array makes Express send it as JSON and set the content type. `res.json(quotes)` does the same thing more explicitly.
- The quotes are hardcoded inside the handler. There is no database in this task; the point is the connection, not the storage.
- The port comes from `process.env.PORT`, falling back to `3000`. Hosting platforms assign a port through that variable. If you change it locally, update the proxy target too. The log message prints 3000 regardless.

## Frontend notes

**React Router.** `main.jsx` wraps the app in `BrowserRouter`, which lets React read and change the URL. `App.jsx` maps paths to components with `Routes` and `Route`. `Link` navigates without a full page reload, which is why it is used instead of `<a>`.

**Fetching in `Quotes.jsx`.**

- `useState([])` holds the quotes, starting as an empty list so the first render has something to map over.
- `useEffect(..., [])` runs once after the first render. Fetching inside it avoids re-requesting on every re-render. An empty dependency array means "only on mount".
- `axios.get(...)` returns a promise. Axios parses the JSON for you, so the array is at `response.data`. With plain `fetch` you would call `response.json()` as an extra step.
- `setQuotes(response.data)` triggers a re-render with the data. `.catch` logs a failed request.
- `quotes.map(...)` renders one block per quote. `key={quote.id}` gives React a stable identity for each item, which is why each quote has an `id`.

## Production

The Vite proxy does not exist after a build. Two common options:

- Put a reverse proxy (for example Nginx) in front, routing `/api/*` to the backend and everything else to the built frontend files. This is the same idea as the dev proxy.
- Deploy them separately, enable the `cors` package in Express, and have the frontend call the backend's full URL, ideally from an environment variable.

## Known loose ends

- `cors` is listed in both `package.json` files but is not used. The proxy makes it unnecessary here, and it is a server package, so it does nothing in the frontend.
- Nothing is shown to the user if the request fails or is still loading; errors only go to the console.
