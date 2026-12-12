# Lecture 1 — Servers, Databases, Node.js & Express

A ground-up introduction to how the web actually works: what a server is, what a database is, and how Node.js + Express let you build both with JavaScript.

![status](https://img.shields.io/badge/lecture-1-blue)
![node](https://img.shields.io/badge/node-%3E%3D18-green)
![express](https://img.shields.io/badge/express-4.x-lightgrey)

---

## Table of Contents

- [The Big Picture](#the-big-picture)
- [What is a Server?](#what-is-a-server)
- [Client, Request, Response](#client-request-response)
- [Ports and Sockets](#ports-and-sockets)
- [Two Meanings of "Server"](#two-meanings-of-server)
- [What is a Database?](#what-is-a-database)
- [Types of Databases](#types-of-databases)
- [ORM / ODM](#orm--odm)
- [What is Node.js?](#what-is-nodejs)
- [What is Express.js?](#what-is-expressjs)
- [Full Lecture 1 Example](#full-lecture-1-example)
- [Glossary](#glossary)
- [Key Takeaways](#key-takeaways)
- [Further Reading](#further-reading)

---

## The Big Picture

Almost every web app you've used is the same three boxes talking to each other:

```
┌──────────┐   request    ┌──────────┐   query    ┌────────────┐
│  Client  │ ───────────▶ │  Server  │ ─────────▶ │  Database  │
│ (browser)│              │ (Node.js)│            │  (Postgres)│
│          │ ◀─────────── │ (Express)│ ◀───────── │            │
└──────────┘   response   └──────────┘   rows     └────────────┘
```

- The **client** asks for something.
- The **server** processes the request (and usually asks the database for data).
- The **server** sends a response back.
- The **database** is where data lives between requests. Servers are stateless-ish; databases remember.

The rest of this lecture defines each box and the vocabulary around it.

---

## What is a Server?

> A **server** is a computer or a piece of software that receives requests from other computers or applications (**clients**) and provides responses or services.

Two things to internalise:

1. A server is **not** special hardware — it's just a program that *listens*.
2. The relationship is **request → process → response**. Everything else (routing, middleware, databases) is detail on top of that loop.

---

## Client, Request, Response

| Term         | Definition                                                                                  |
| ------------ | ------------------------------------------------------------------------------------------- |
| **Client**   | A device or software that sends requests to a server to access data or services.             |
| **Request**  | A message sent by a client asking the server to perform an action or provide something.      |
| **Response** | The message returned by the server after processing the request.                             |

An HTTP request carries:

- **Method** — the verb: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`
- **Path** — what you're asking for: `/users/42`
- **Headers** — metadata: `Content-Type: application/json`, `Authorization: Bearer …`
- **Body** — optional payload (usually JSON on `POST`/`PUT`/`PATCH`)

An HTTP response carries:

- **Status code** — `200` OK, `201` Created, `400` Bad Request, `404` Not Found, `500` Server Error
- **Headers**
- **Body** — often JSON

> **Rule of thumb:** if a client can't tell whether it succeeded, you sent the wrong status code.

---

## Ports and Sockets

> A **port** is a communication endpoint on a device that helps direct incoming network traffic to the correct application or service.

> A **socket** is the OS endpoint your program uses to send/receive data — an **IP + port** pair.

```
   one machine (IP: 127.0.0.1)
   ┌──────────────────────────────────────────────┐
   │  :3000  →  your Express API                  │
   │  :5432  →  PostgreSQL                        │
   │  :6379  →  Redis                             │
   │  :22    →  SSH                               │
   └──────────────────────────────────────────────┘
```

- The **IP address** says *which machine*.
- The **port** says *which program on that machine*.
- Well-known ports: `80` HTTP, `443` HTTPS, `5432` Postgres, `3306` MySQL, `27017` MongoDB.
- A single **connection** is really identified by a 4-tuple: `(client IP, client port, server IP, server port)`. That's why 1,000 clients can all hit `:3000` at once — each gets its own socket.

---

## Two Meanings of "Server"

| Meaning                 | Description                                                                     | Example                                           |
| ----------------------- | ------------------------------------------------------------------------------- | ------------------------------------------------- |
| **Server as hardware**  | A physical machine (or VM/container) that provides services to other devices.    | A Linux box in a data centre running your app     |
| **Server as software**  | A program that listens for incoming requests and responds to them.               | `app.listen(3000)` in Express, `nginx`, `httpd`   |

### Code — the smallest possible server (raw Node, no Express)

```js
// server.js
const http = require('node:http'); // built into Node, no install needed

const server = http.createServer((req, res) => {
  console.log(`${req.method} ${req.url}`);

  if (req.method === 'GET' && req.url === '/') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Hello from raw Node!' }));
  } else {
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not found');
  }
});

server.listen(3000, () => {
  console.log('Listening on http://localhost:3000');
});
```

```bash
node server.js
curl http://localhost:3000          # {"message":"Hello from raw Node!"}
curl -i http://localhost:3000/nope  # HTTP/1.1 404 Not Found
```

**Notice how much you're doing by hand:** URL matching, status codes, headers, serialising JSON. That friction is exactly why Express exists.

---

## What is a Database?

> A **database** is an organised collection of data that can be stored, accessed, managed, and updated efficiently.

> A **DBMS** (Database Management System) is the software that lets us create, store, retrieve, update, and manage data in a database.

> A **database server** is a running service that manages database operations and lets applications connect to and work with the stored data.

The mental model:

- **Database** = the data
- **DBMS** = the software that manages it (PostgreSQL, MySQL, SQLite, MongoDB)
- **Database server** = that DBMS running as a process listening on a port (`:5432`), which your Node app connects to as a **client**

Yes — your backend is a **server to the browser** and a **client to the database** at the same time. Client/server is a role, not an identity.

### The four operations you'll use 95% of the time (CRUD)

| Operation  | SQL       | Mongoose (MongoDB)        |
| ---------- | --------- | ------------------------- |
| **C**reate | `INSERT`  | `.create()`               |
| **R**ead   | `SELECT`  | `.find()` / `.findById()` |
| **U**pdate | `UPDATE`  | `.findByIdAndUpdate()`    |
| **D**elete | `DELETE`  | `.findByIdAndDelete()`    |

---

## Types of Databases

### Relational (SQL)

Data is organised into **tables** with **rows** and **columns**. Tables relate to each other via **foreign keys**. Strong schema, strong consistency, ACID transactions. Examples: **PostgreSQL, MySQL, SQLite, SQL Server**.

```sql
CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  email      TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE posts (
  id      SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title   TEXT NOT NULL
);

SELECT users.email, posts.title
FROM posts
JOIN users ON users.id = posts.user_id;
```

### Non-relational (NoSQL)

Data is organised in **other structures** — documents, key-value pairs, graphs, wide columns. Flexible schema, horizontal scaling, great for unstructured or rapidly-changing data. Examples: **MongoDB (documents), Redis (key-value), Neo4j (graph), Cassandra (wide column)**.

```json
{
  "_id": "65f1c2a9e13b4a0012ab34cd",
  "email": "ada@example.com",
  "profile": { "name": "Ada", "timezone": "UTC+1" },
  "tags": ["admin", "beta-tester"],
  "posts": [{ "title": "First post", "likes": 3 }]
}
```

### SQL vs NoSQL at a glance

| | Relational (SQL) | Non-relational (NoSQL) |
| --- | --- | --- |
| Structure | Tables, rows, columns | Documents, KV pairs, graphs |
| Schema | Fixed, enforced by the DB | Flexible / optional |
| Relationships | `JOIN`s + foreign keys | Embedding or manual references |
| Scaling | Vertical (bigger machine) mostly | Horizontal (more machines) |
| Best for | Money, orders, anything needing integrity | Logs, feeds, caches, evolving shapes |
| Examples | Postgres, MySQL, SQLite | MongoDB, Redis, Neo4j |

> **Don't pick a database because it's trendy.** If your data has clear relationships and you need correctness guarantees, use SQL. That covers most apps.

---

## ORM / ODM

> An **ORM/ODM** is a programming technique or software layer that acts as a **bridge between an object-oriented programming language and a database**.

- **ORM** — Object-Relational Mapper (SQL databases)
- **ODM** — Object-Document Mapper (document databases like MongoDB)

You write objects and method calls; the ORM/ODM writes the SQL/queries.

### Example — Prisma (ORM, SQL)

```prisma
// schema.prisma
model User {
  id    Int    @id @default(autoincrement())
  email String @unique
  posts Post[]
}
```

```js
// app code — no SQL string in sight
const user = await prisma.user.create({
  data: { email: 'ada@example.com' },
});

const withPosts = await prisma.user.findUnique({
  where: { id: user.id },
  include: { posts: true },
});
```

### Example — Mongoose (ODM, MongoDB)

```js
const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  { email: { type: String, unique: true, required: true } },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

await mongoose.connect(process.env.MONGO_URL);
const user = await User.create({ email: 'ada@example.com' });
```

**Trade-off:** ORMs give you safety, validation, and autocompletion — at the cost of hidden queries and the "N+1 problem". Learn the SQL underneath at least a little; you'll need it for debugging and performance.

---

## What is Node.js?

> **Node.js** is a JavaScript **runtime environment** that lets us execute JavaScript **outside a web browser**.

Before Node (2009), JS only ran in browsers. Node took Chrome's JS engine, added OS-level APIs (files, network, processes), and gave JS a place to run servers.

### V8 — the engine

**V8** is the JavaScript engine that **compiles JS to machine code**. It's the same engine inside Chrome and Node. Node = **V8 + libuv (event loop / I/O) + standard library (`fs`, `http`, `crypto`, …)**.

```
Node.js = V8 (executes JS) + libuv (async I/O, thread pool) + core modules
```

### Non-blocking I/O with the event loop

> Node.js can handle many requests at the same time **without creating a new thread for each one**. While one request is waiting for a database to respond, Node doesn't sit idle — it moves on to handle other requests.

This is what makes Node efficient for **APIs and chat apps**, where the server spends most of its time *waiting* on data rather than crunching numbers.

```js
const fs = require('node:fs');

// ❌ Blocking: the entire process freezes for the duration of the read.
//    No other request can be handled until it finishes.
const data = fs.readFileSync('big.txt', 'utf8');
console.log('read complete');

// ✅ Non-blocking: Node hands the read to libuv, returns immediately,
//    and runs the callback when the data is ready.
fs.readFile('big.txt', 'utf8', (err, data) => {
  if (err) return console.error(err);
  console.log('read complete');
});
console.log('this line runs FIRST');
```

Output of the second block:

```
this line runs FIRST
read complete
```

The same pattern applies to every database call, HTTP call, and file read you'll write. In Express you'll use `async/await`, which is the same non-blocking machinery with nicer syntax.

> ⚠️ **The one rule:** never block the event loop. One synchronous CPU-heavy loop (say, a 2-second `for` loop) freezes **every** request on the server. Offload heavy CPU work to a worker thread, a child process, or a queue.

### Browser JS vs Node.js JS

| | Browser JavaScript | Node.js JavaScript |
| --- | --- | --- |
| **Purpose** | Make buttons click, pages interactive | Read files, talk to databases, create servers |
| **Global object** | `window` | `global` |
| **DOM access** | `document.querySelector` ✅ | ❌ none |
| **File system** | ❌ (sandboxed) | ✅ `require('node:fs')` |
| **Networking** | `fetch` to *other* servers | `http`, `net` — can *be* the server |
| **Modules** | `import` / ESM | `require` (CJS) **or** `import` (ESM) |

### Running JS on Node

```bash
node -v            # v20.x or v22.x
node app.js        # run a file
node -e "console.log(2 + 2)"   # run a one-liner
```

---

## What is Express.js?

> **Express.js** is a lightweight **web framework for Node.js** that makes it easier to create servers, handle HTTP requests, and build APIs. It provides routing, middleware, and request/response helpers on top of Node's raw `http` module.

It is *not* a replacement for Node — it's a thin layer. Under the hood it's still `http.createServer`.

```bash
npm init -y
npm install express
```

### The same server, in Express

```js
// app.js
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.json({ message: 'Hello from Express!' });
});

app.listen(3000, () => {
  console.log('API on http://localhost:3000');
});
```

Compare with the raw `http` version: no manual URL matching, no manual `JSON.stringify`, no manual `Content-Type`. That's the whole value proposition.

### 1. Routing — mapping `(method, path) → handler`

```js
// static path
app.get('/health', (req, res) => res.json({ ok: true }));

// route parameter  →  GET /users/42
app.get('/users/:id', (req, res) => {
  res.json({ id: req.params.id });
});

// query string    →  GET /search?q=node&limit=5
app.get('/search', (req, res) => {
  const { q = '', limit = 10 } = req.query;
  res.json({ q, limit: Number(limit) });
});

// body parsing — requires the express.json() middleware
app.post('/users', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'email is required' });
  res.status(201).json({ id: 1, email });
});
```

| Where the data lives | Express accessor |
| --- | --- |
| `/users/:id` → `42` | `req.params.id` (string) |
| `?q=node` | `req.query.q` (string) |
| JSON body | `req.body` (needs `express.json()`) |
| Headers | `req.headers['authorization']` |
| The path only | `req.path` / `req.method` |

> Always validate and coerce. `req.params.id` and `req.query.limit` are **strings**, even when they look like numbers.

### 2. Middleware — functions that run in sequence before the handler

```js
app.use(...)   // runs for EVERY request
```

A middleware receives `(req, res, next)` and must either **call `next()`** or **end the response**. Forgetting `next()` is the #1 cause of "my request hangs forever".

```
request ──▶ mw1 ──next()──▶ mw2 ──next()──▶ handler ──▶ response
                └──res.send()──▶ response (short-circuit)
```

```js
// Logger — runs on every request, then passes control on
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next(); // <- without this, nothing else ever runs
});

// Body parser — populates req.body for JSON payloads
app.use(express.json());

// Auth guard — applied to a single route, short-circuits on failure
function requireApiKey(req, res, next) {
  if (req.headers['x-api-key'] !== process.env.API_KEY) {
    return res.status(401).json({ error: 'unauthorized' }); // no next()
  }
  next();
}

app.get('/private', requireApiKey, (req, res) => {
  res.json({ secret: 'you got in' });
});

// Error handler — MUST have exactly 4 params and be registered LAST
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});
```

**Order matters.** Middleware runs top to bottom. `express.json()` must come before any handler that reads `req.body`; the error handler must come after all routes.

### 3. `req` / `res` objects

Express's wrappers around Node's raw `request`/`response`.

```js
req.method        // 'GET'
req.path          // '/users/42'
req.params        // { id: '42' }
req.query         // { q: 'node' }
req.body          // parsed JSON
req.headers       // lowercased header object
req.ip            // client IP
req.get('Content-Type')

res.status(201)          // set status (chainable)
res.json({ ok: true })   // set Content-Type + stringify + send
res.send('text')         // send a string/buffer
res.sendStatus(204)      // status + text
res.redirect('/login')
res.set('X-Custom', 'v')
```

`res.json()` **ends** the response. Calling two `res.*` methods on the same request throws `ERR_HTTP_HEADERS_SENT`.

### 4. Router — a mini-app for grouping routes

As the app grows, keep routes in their own files.

```js
// routes/users.js
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.json({ users: [] }));
router.get('/:id', (req, res) => res.json({ id: req.params.id }));
router.post('/', (req, res) => res.status(201).json(req.body));

module.exports = router;
```

```js
// app.js
const usersRouter = require('./routes/users');
app.use('/users', usersRouter);
// GET  /users      → router.get('/')
// GET  /users/42   → router.get('/:id')
// POST /users      → router.post('/')
```

---

## Full Lecture 1 Example

An Express API with an in-memory array standing in for the database. Same shape you'll use later with Postgres or MongoDB — only the storage changes.

```js
// app.js
const express = require('express');

const app = express();
app.use(express.json());

// ---- "database" (will be replaced by a real DB later) ----
let users = [];
let nextId = 1;

// ---- middleware ----
app.use((req, res, next) => {
  console.log(`${req.method} ${req.originalUrl}`);
  next();
});

// ---- routes ----
app.get('/health', (req, res) => res.json({ ok: true }));

// READ all
app.get('/users', (req, res) => {
  res.json(users);
});

// READ one
app.get('/users/:id', (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });
  res.json(user);
});

// CREATE
app.post('/users', (req, res) => {
  const { email } = req.body;

  if (typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ error: 'A valid email is required' });
  }
  if (users.some((u) => u.email === email)) {
    return res.status(409).json({ error: 'Email already exists' });
  }

  const user = { id: nextId++, email };
  users.push(user);
  res.status(201).json(user);
});

// UPDATE
app.patch('/users/:id', (req, res) => {
  const user = users.find((u) => u.id === Number(req.params.id));
  if (!user) return res.status(404).json({ error: 'User not found' });

  if (req.body.email) user.email = req.body.email;
  res.json(user);
});

// DELETE
app.delete('/users/:id', (req, res) => {
  const before = users.length;
  users = users.filter((u) => u.id !== Number(req.params.id));
  if (users.length === before) {
    return res.status(404).json({ error: 'User not found' });
  }
  res.status(204).end();
});

// ---- error handler (last) ----
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(3000, () => console.log('API on http://localhost:3000'));
```

### Try it

```bash
node app.js

# health check
curl http://localhost:3000/health

# create
curl -X POST http://localhost:3000/users \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@example.com"}'

# read all
curl http://localhost:3000/users

# read one
curl http://localhost:3000/users/1

# update
curl -X PATCH http://localhost:3000/users/1 \
  -H "Content-Type: application/json" \
  -d '{"email":"ada@new.com"}'

# delete
curl -i -X DELETE http://localhost:3000/users/1
```

### Trace one request

`POST /users` with `{"email":"ada@example.com"}`:

1. Client opens a **socket** to `127.0.0.1:3000` and sends an HTTP request.
2. Node's `http` server parses it; Express dispatches it into the middleware chain.
3. `express.json()` parses the body → `req.body = { email: 'ada@example.com' }`.
4. The logger middleware prints and calls `next()`.
5. The route handler validates, "inserts" into the array, and calls `res.status(201).json(user)`.
6. Express serialises the JSON, writes headers + body to the **socket**.
7. The client receives `201 Created` with the new user.
8. **The request is now forgotten.** State lives in the "database", not in the request. That's why the database matters.

---

## Glossary

| Term | One-line definition |
| --- | --- |
| **Server** | Computer or software that receives requests and returns responses. |
| **Client** | Device or software that sends requests to a server. |
| **Request** | Message from client asking the server to do something. |
| **Response** | Message from server after processing a request. |
| **HTTP method** | The verb: GET, POST, PUT, PATCH, DELETE. |
| **Status code** | 3-digit result: 2xx OK, 4xx client error, 5xx server error. |
| **Port** | Numeric endpoint that routes traffic to the right application on a machine. |
| **Socket** | OS endpoint (IP + port) a program uses to send/receive data. |
| **Database** | Organised collection of data that can be stored, accessed, and updated. |
| **DBMS** | Software that manages a database (Postgres, MySQL, MongoDB). |
| **Database server** | A running DBMS service that applications connect to. |
| **SQL** | Relational database language; data in tables with rows/columns. |
| **NoSQL** | Non-relational databases; documents, key-value, graphs. |
| **ORM** | Layer mapping objects in code to relational tables (Prisma, Sequelize). |
| **ODM** | Layer mapping objects in code to documents (Mongoose). |
| **Node.js** | JS runtime that runs JavaScript outside the browser. |
| **V8** | JS engine that compiles JS to machine code. |
| **Event loop** | Mechanism that lets Node handle many requests without one thread each. |
| **Non-blocking I/O** | Starting an I/O operation and continuing instead of waiting for it. |
| **Express.js** | Lightweight Node web framework: routing, middleware, req/res helpers. |
| **Routing** | Mapping `(method, path)` → handler. |
| **Middleware** | Function `(req, res, next)` that runs in sequence before the handler. |
| **Router** | Mini Express app for grouping related routes. |

---

## Key Takeaways

1. **A server is a program that listens.** Request → process → response. Everything else is detail.
2. **IP = which machine, port = which program.** A socket is the IP+port endpoint you send/receive on.
3. **Client and server are roles, not identities.** Your API is a server to the browser and a client to the database.
4. **A database is the memory of the system.** Servers come and go; data needs somewhere permanent.
5. **SQL for structure and integrity, NoSQL for flexibility and scale.** Pick deliberately, not by hype.
6. **ORMs/ODMs trade SQL for objects.** Convenient — but learn the queries underneath.
7. **Node's superpower is non-blocking I/O.** Never block the event loop; one sync loop freezes everyone.
8. **Express is a thin layer over `http`.** It buys you routing, middleware, and readable `req`/`res`.
9. **Middleware order matters.** `express.json()` before body-reading routes, error handler last, and never forget `next()`.
10. **Validate every input.** `req.params` and `req.query` are strings; `req.body` is whatever the client sent.

---

## Further Reading

- [Node.js — Official Docs](https://nodejs.org/docs/latest/api/)
- [Express — Official Docs](https://expressjs.com/)
- [MDN — HTTP Overview](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
- [MDN — An Overview of HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview)
- [PostgreSQL — Official Docs](https://www.postgresql.org/docs/)
- [MongoDB — Official Docs](https://www.mongodb.com/docs/)
- [Prisma — Official Docs](https://www.prisma.io/docs)
- [Mongoose — Official Docs](https://mongoosejs.com/docs/)
- [Node.js — The Event Loop, Timers, and `process.nextTick()`](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick)

---

## Up Next (Lecture 2 preview)

- Connecting a real database from Node (`pg` / Prisma / Mongoose)
- Environment variables and `.env` (`process.env`)
- Structuring a project: `routes/`, `controllers/`, `models/`, `middleware/`
- Async error handling (`async/await` + try/catch wrappers)
- Authentication basics and hashing passwords

---

*Lecture 1 — Servers, Databases, Node.js & Express. Built as a study reference; PRs welcome.*