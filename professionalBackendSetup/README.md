# Professional Backend Project

A Node.js + Express + MongoDB (Mongoose) backend **scaffold**, set up the way production projects are organised: separated folders for routes, controllers, models, middlewares, utils and DB connection, plus dev tooling (nodemon, Prettier).

> **Status:** project setup stage. The folder structure, dependencies and scripts are in place. `server.js`, `src/app.js` and `src/constants.js` are still empty, and the code snippets below show what each file is meant to contain.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [package.json Explained](#packagejson-explained)
4. [Folder-by-Folder Guide](#folder-by-folder-guide)
5. [How a Request Flows](#how-a-request-flows)
6. [Setup Walkthrough (What Goes in Each File)](#setup-walkthrough-what-goes-in-each-file)
7. [Important Concepts](#important-concepts)
8. [Dev Tooling: nodemon and Prettier](#dev-tooling-nodemon-and-prettier)
9. [Git Basics: .gitignore and .gitkeep](#git-basics-gitignore-and-gitkeep)
10. [Environment Variables](#environment-variables)
11. [Next Steps](#next-steps)
12. [Running the Project](#running-the-project)

---

## Tech Stack

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18+ recommended | JavaScript runtime |
| Express | ^5.3.0 | Web framework: routing and middleware |
| Mongoose | ^9.13.6 | ODM: schemas and models for MongoDB |
| nodemon | ^3.1.11 (dev) | Auto-restarts the server when files change |
| Prettier | ^3.10.3 (dev) | Code formatter for a consistent style |

---

## Project Structure

```
professionalBackendSetup/
├── public/
│   └── temp/
│       └── .gitkeep        # keeps the empty folder tracked by git
├── src/
│   ├── controllers/        # request-handling logic
│   ├── db/                 # database connection
│   ├── middlewares/        # functions that run between request and response
│   ├── models/             # Mongoose schemas and models
│   ├── routes/             # URL → controller mapping
│   ├── utils/              # reusable helpers
│   ├── app.js              # builds the Express app
│   └── constants.js        # fixed values used across the project
├── server.js               # entry point: connects DB and starts the server
├── package.json
└── README.md
```

**Why this layout?** Each folder has one responsibility (*separation of concerns*). When the project grows to dozens of routes and models, you always know where to look, and changes in one layer don't break the others.

---

## package.json Explained

```json
{
  "type": "module",
  "main": "server.js",
  "scripts": { "dev": "nodemon server.js" },
  "dependencies": { "express": "^5.3.0", "mongoose": "^9.13.6" },
  "devDependencies": { "nodemon": "^3.1.11", "prettier": "^3.10.3" }
}
```

| Field | Meaning |
|-------|---------|
| `"type": "module"` | Enables **ES Modules**: use `import` / `export` instead of `require` / `module.exports`. Note: relative imports must include the extension, e.g. `import app from "./src/app.js"`. |
| `"main"` | The entry file of the project. |
| `"scripts"` | Shortcuts run with `npm run <name>`. `npm run dev` starts the server through nodemon. |
| `dependencies` | Packages needed **when the app runs** (also in production). |
| `devDependencies` | Packages needed **only during development** (nodemon, Prettier). Installed with `npm install --save-dev`. |
| `^5.3.0` | Caret range: allows minor and patch updates (5.x.x) but not a new major version. |

`package-lock.json` pins the exact installed versions of every dependency (including nested ones) so everyone gets identical installs. Commit it; never edit it by hand.

---

## Folder-by-Folder Guide

### `server.js`: entry point
Responsible only for **starting things**: load env variables, connect to the database, then start listening on a port. It contains no business logic.

### `src/app.js`: the Express app
Creates the `app` instance, registers global middleware (JSON parsing, CORS, cookies) and mounts routes. It **doesn't** call `listen()`. Keeping this separate from `server.js` makes the app easy to test.

### `src/constants.js`: fixed values
Holds values that never change at runtime and are used in many places, so you avoid "magic strings" scattered everywhere.
```js
export const DB_NAME = "professionalbackend";
```

### `src/db/`: database connection
One file (e.g. `index.js`) that exports a function to connect to MongoDB.

### `src/models/`: data shape
Mongoose **schemas and models** (User, Todo, Video, etc.). A schema defines fields, types, validation and defaults; a model is what you use to query the collection.

### `src/controllers/`: the logic
Functions that do the real work for a request: read input, call models, send the response. Example: `registerUser`, `getAllTodos`.

### `src/routes/`: the URL map
Connects an HTTP method + URL to a controller. Example: `POST /api/v1/users/register` → `registerUser`. Routes contain no logic themselves.

### `src/middlewares/`: request pipeline steps
Functions that run **before** the controller: authentication checks, file upload handling, logging, etc.

### `src/utils/`: helpers
Small reusable pieces that don't belong to any one feature: an async error wrapper, a custom error class, a standard API response class, file upload helpers.

### `public/temp/`: temporary file storage
A place for files that are briefly saved on the server (for example, uploads before sending them to cloud storage). The `.gitkeep` file exists only so git tracks this otherwise empty folder.

---

## How a Request Flows

```
Client
  │  POST /api/v1/todos
  ▼
server.js ─► app.js
                │
                ▼
          Global middleware   (express.json, cors, cookie-parser ...)
                │
                ▼
          Route               (routes/todo.routes.js)
                │
                ▼
          Route middleware    (auth check, multer upload ...)
                │
                ▼
          Controller          (controllers/todo.controller.js)
                │
                ▼
          Model               (models/todo.model.js) ◄──► MongoDB
                │
                ▼
          JSON response ─► Client
```

---

## Setup Walkthrough (What Goes in Each File)

These are the standard patterns for filling in the empty files.

### 1. `src/constants.js`
```js
export const DB_NAME = "professionalbackend";
```

### 2. `src/db/index.js`: connect to MongoDB
```js
import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

const connectDB = async () => {
    try {
        const connection = await mongoose.connect(
            `${process.env.MONGODB_URI}/${DB_NAME}`
        );
        console.log(`MongoDB connected. Host: ${connection.connection.host}`);
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        process.exit(1); // stop the app: it can't work without a DB
    }
};

export default connectDB;
```
Key points:
- Database work can fail, so it is wrapped in `try/catch`.
- Database work takes time, so it is `async/await`.
- `process.exit(1)` ends the process with an error code.

### 3. `src/app.js`
```js
import express from "express";

const app = express();

app.use(express.json({ limit: "16kb" }));          // parse JSON bodies
app.use(express.urlencoded({ extended: true }));    // parse form bodies
app.use(express.static("public"));                  // serve files from /public

export default app;
```

### 4. `server.js`
```js
import "dotenv/config";               // loads .env (npm install dotenv)
import connectDB from "./src/db/index.js";
import app from "./src/app.js";

connectDB()
    .then(() => {
        app.listen(process.env.PORT || 8000, () => {
            console.log(`Server running on port ${process.env.PORT || 8000}`);
        });
    })
    .catch((err) => console.error("Startup failed:", err));
```
The server only starts **after** the database is connected.

---

## Important Concepts

### 1. ES Modules vs CommonJS
| | CommonJS | ES Modules (this project) |
|---|---|---|
| Import | `const x = require("x")` | `import x from "x"` |
| Export | `module.exports = x` | `export default x` / `export const x` |
| Enabled by | default | `"type": "module"` |

Don't mix both styles in one project.

### 2. Middleware
A function with access to `(req, res, next)`. It can modify the request, end the response, or call `next()` to pass control onward.
```js
const logger = (req, res, next) => {
    console.log(req.method, req.url);
    next();
};
app.use(logger);
```
Order matters: middleware runs in the order it is registered.

Common middleware for backends:
| Package | Purpose |
|---------|---------|
| `express.json()` | Reads JSON request bodies into `req.body` |
| `cors` | Controls which front-end origins may call the API |
| `cookie-parser` | Reads and sets cookies |
| `multer` | Handles file uploads |

### 3. Controllers vs Routes
- **Routes** answer "which URL goes where?"
- **Controllers** answer "what happens when it's hit?"

### 4. Async error handling
Async functions can throw errors that Express won't catch automatically in older versions. A common utility wraps them:
```js
// src/utils/asyncHandler.js
const asyncHandler = (fn) => (req, res, next) =>
    Promise.resolve(fn(req, res, next)).catch(next);

export { asyncHandler };
```
(Express 5 forwards rejected promises from async handlers to the error handler itself, but a wrapper is still common practice.)

### 5. Standard API errors and responses
Keeping a uniform shape makes the front-end's job easy.
```js
// src/utils/ApiError.js
class ApiError extends Error {
    constructor(statusCode, message = "Something went wrong", errors = []) {
        super(message);
        this.statusCode = statusCode;
        this.errors = errors;
        this.success = false;
    }
}
export { ApiError };
```

### 6. HTTP status codes
| Code | Meaning |
|------|---------|
| 200 | OK |
| 201 | Created |
| 400 | Bad request (invalid input) |
| 401 | Unauthorized (not logged in) |
| 403 | Forbidden (logged in but not allowed) |
| 404 | Not found |
| 500 | Server error |

### 7. API versioning
Prefix routes with `/api/v1/...` so you can ship `/api/v2/...` later without breaking existing clients.

### 8. Database connected first, server second
If the DB isn't reachable, the app can't serve data correctly, so startup is chained: `connectDB().then(start server)`.

---

## Dev Tooling: nodemon and Prettier

### nodemon
Watches your files and restarts the server on every save.
```bash
npm run dev
```

### Prettier
An opinionated formatter so the whole team writes code in the same style. Create two files in the project root:

`.prettierrc`
```json
{
    "singleQuote": false,
    "bracketSpacing": true,
    "tabWidth": 2,
    "trailingComma": "es5",
    "semi": true
}
```

`.prettierignore`
```
node_modules
.env
*.env.*
package-lock.json
```
Format everything with `npx prettier --write .`.

---

## Git Basics: .gitignore and .gitkeep

- **`.gitignore`**: lists files git must **not** track. At minimum:
  ```
  node_modules
  .env
  .env.*
  public/temp/*
  !public/temp/.gitkeep
  ```
- **`.gitkeep`**: git doesn't track empty folders. A placeholder file (`.gitkeep`) forces `public/temp/` to be included. The `!public/temp/.gitkeep` line makes sure it isn't ignored along with the folder's other contents.

---

## Environment Variables

Secrets and settings that change per environment (development, production) live in a `.env` file, **never in code and never committed**.

`.env`
```
PORT=8000
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net
```
Read them in code with `process.env.PORT`. Also commit a `.env.example` listing the variable **names** (without secrets) so others know what to set.

---

## Next Steps

- [ ] Fill in `constants.js`, `src/db/index.js`, `app.js` and `server.js`
- [ ] Add a `.gitignore`, `.env`, `.env.example` and Prettier config
- [ ] Install `dotenv`, `cors`, `cookie-parser`
- [ ] Create models (e.g. User) in `src/models/`
- [ ] Add utils: `asyncHandler`, `ApiError`, `ApiResponse`
- [ ] Build routes and controllers, versioned under `/api/v1`
- [ ] Add authentication (JWT, bcrypt) and file uploads (multer)
- [ ] Add a global error-handling middleware

---

## Running the Project

```bash
# 1. install dependencies
npm install

# 2. create your .env file (see Environment Variables)

# 3. start in development mode (auto-restart)
npm run dev
```

---

## Key Takeaways

- Organise by **responsibility**: routes → controllers → models; shared helpers in utils.
- `app.js` builds the app; `server.js` starts it.
- Connect to the database **before** listening for requests.
- Use `dependencies` for runtime packages and `devDependencies` for tooling.
- Never commit secrets: use `.env` and `.gitignore`.
- `"type": "module"` means `import`/`export` everywhere (with `.js` extensions on relative imports).
