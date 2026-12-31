# Professional Backend Project

A Node.js + Express 5 + MongoDB (Mongoose) backend, organised the way production projects are. This README documents what has been covered so far and grows with the project.

**Author:** Noumaan Nabi

## Progress

- [x] Project setup: npm, ES Modules, nodemon, Prettier
- [x] Git setup: `.gitignore`, `.gitkeep`
- [x] Environment variables with `dotenv`
- [x] MongoDB connection with Mongoose
- [x] Express app and core middleware (CORS, body parsing, cookies, static files)
- [ ] Models, controllers, routes, custom middlewares, utils

## Tech Stack

| Package | Purpose |
|---------|---------|
| `express` | Web framework |
| `mongoose` | MongoDB object modelling (ODM) |
| `dotenv` | Loads `.env` into `process.env` |
| `cors` | Controls which origins can call the API |
| `cookie-parser` | Reads cookies into `req.cookies` |
| `nodemon` (dev) | Restarts the server on file changes |
| `prettier` (dev) | Code formatting |

## Project Structure

```
├── public/temp/.gitkeep   # temporary file storage
├── src/
│   ├── controllers/       # request logic (empty for now)
│   ├── db/db.js           # MongoDB connection
│   ├── middlewares/       # custom middleware (empty for now)
│   ├── models/            # Mongoose models (empty for now)
│   ├── routes/            # URL mapping (empty for now)
│   ├── utils/             # helpers (empty for now)
│   ├── app.js             # Express app + middleware
│   └── constants.js       # fixed values (DB_NAME)
├── server.js              # entry point
├── .env.sample            # environment variable template
├── .gitignore
├── .prettierrc
├── .prettierignore
└── package.json
```

## Getting Started

```bash
git clone https://github.com/aakhmakhkout/Professional-Backend-Project.git
cd Professional-Backend-Project
npm install
cp .env.sample .env    # then fill in your values
npm run dev
```

### Environment Variables

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net
CORS_ORIGIN=*
```

`PORT` falls back to `8000` if not set. Never commit `.env`.

## What's Covered

### 1. Project setup
- `"type": "module"` enables `import` / `export`. Local imports need the `.js` extension.
- `dependencies` are needed to run the app; `devDependencies` only during development.
- `npm run dev` runs `nodemon server.js`.

### 2. Git and formatting
- `.gitignore` keeps `node_modules`, `.env` and logs out of git.
- Git ignores empty folders, so `.gitkeep` keeps `public/temp/` tracked.
- `.prettierrc` sets the code style; `.prettierignore` lists files to skip.

### 3. Constants (`src/constants.js`)
Fixed values live in one place:

```js
export const DB_NAME = "YouToo"
```

### 4. Database connection (`src/db/db.js`)

```js
const connectDB = async () => {
  try {
    const connectionInstance = await mongoose.connect(
      `${process.env.MONGODB_URI}/${DB_NAME}`
    );
    console.log(`DB HOST: ${connectionInstance.connection.host}`);
  } catch (err) {
    console.log("MongoDB connection error", err);
    process.exit(1);
  }
};
```

- The database is "in another continent": always use `async/await`.
- Connections can fail: always use `try/catch`.
- `process.exit(1)` stops the app with a failure code.

**Two ways to connect:** an IIFE directly in `server.js` (kept there as commented code), or a separate function in `db/` (used here, cleaner and reusable).

### 5. Entry point (`server.js`)
`import "dotenv/config"` comes first so env variables are loaded before anything else. The server starts listening only **after** the database connects:

```js
connectDB()
  .then(() => app.listen(port))
  .catch((err) => console.log("MongoDB db connection failed", err));
```

### 6. Express app and middleware (`src/app.js`)
`app.use()` registers middleware, which runs in the order registered.

| Middleware | What it does |
|------------|--------------|
| `cors({ origin, credentials: true })` | Allows the front-end origin, with cookies |
| `express.json({ limit: "16kb" })` | Parses JSON bodies |
| `express.urlencoded({ extended: true, limit: "16kb" })` | Parses form / URL-encoded data |
| `cookieParser()` | Reads cookies sent by the browser |
| `express.static("public")` | Serves files from `public/` |

The body limits protect the server from oversized requests.

> Browsers reject `CORS_ORIGIN=*` for requests that send cookies. Use the exact front-end URL in that case.

## Next Up

- Async handler, `ApiError` and `ApiResponse` utilities
- Models, controllers and routes
- Authentication and file uploads
