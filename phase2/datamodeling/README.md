# Todo App: Data Modeling with Mongoose

A Node.js + Express + MongoDB (Mongoose) backend project focused on learning **data modeling**: designing schemas and the relationships between them for a Todo application with Users, Todos and Sub-Todos.

---

## Table of Contents

1. [Tech Stack](#tech-stack)
2. [Project Structure](#project-structure)
3. [How the Server Works](#how-the-server-works)
4. [What is Data Modeling?](#what-is-data-modeling)
5. [Mongoose Basics](#mongoose-basics)
6. [The Models in This Project](#the-models-in-this-project)
7. [Relationships Explained](#relationships-explained)
8. [Schema Options Cheat Sheet](#schema-options-cheat-sheet)
9. [Querying: CRUD and populate()](#querying-crud-and-populate)
10. [Intermediate Topics](#intermediate-topics)
11. [Known Issues / Fixes](#known-issues--fixes)
12. [Next Steps](#next-steps)
13. [Running the Project](#running-the-project)

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| Node.js | JavaScript runtime |
| Express | Web framework (routes, middleware) |
| MongoDB | NoSQL document database |
| Mongoose | ODM (Object Data Modeling) library for MongoDB |

---

## Project Structure

```
project-root/
├── server.js          # Entry point: starts the server
└── src/
    ├── app.js         # Creates and exports the Express app
    └── models/
        ├── user.models.js
        ├── todo.models.js
        └── sub_todo.models.js
```

**Why split `server.js` and `app.js`?**
- `app.js` builds the app (middleware, routes). It does not listen on a port.
- `server.js` imports the app and starts listening.
- This separation makes testing easier (tools like Supertest can import `app` without starting a real server) and keeps the code organized.

---

## How the Server Works

**`app.js`**
```js
const express = require("express")
const app = express()
module.exports = app
```
- `express()` creates an application instance.
- `module.exports = app` makes it importable elsewhere (CommonJS syntax).

**`server.js`**
```js
const app = require("./src/app")

app.listen(3000, () => {
    console.log("server running on port 3000");
})
```
- `require("./src/app")` imports the app.
- `app.listen(3000, callback)` binds the app to port 3000. The callback runs once the server is ready.

### Request lifecycle (basic)
```
Client request → Express app → Middleware → Route handler → Mongoose model → MongoDB
                                                                  ↓
Client response ← Express app ← Route handler ← result ←──────────┘
```

---

## What is Data Modeling?

Data modeling is **deciding how your data is structured and how pieces of data relate to each other** before writing queries or routes.

Questions you answer while modeling:
- What entities exist? (User, Todo, SubTodo)
- What fields does each have, and what types?
- Which fields are required, unique, or have defaults?
- How are entities connected? (one-to-many, many-to-many)
- Should related data be **embedded** (nested inside a document) or **referenced** (stored in another collection by ID)?

### Entity Relationship (this project)

```
User (1) ────────< (many) Todo (1) ────────< (many) SubTodo
  │                                                   ▲
  └───────────────────────────────────────────────────┘
              (User also creates SubTodos)
```

- One **User** creates many **Todos**.
- One **Todo** has many **SubTodos**.
- One **User** also creates many **SubTodos**.

---

## Mongoose Basics

### What is Mongoose?
MongoDB is **schemaless**: documents in one collection can have any shape. Mongoose adds structure on top:

- **Schema**: defines the shape, types, and rules of documents.
- **Model**: a class compiled from a schema; used to create, read, update and delete documents.
- **Document**: one instance of a model (one row-like record).
- **Collection**: the MongoDB equivalent of a table.

### Core flow
```js
const schema = new mongoose.Schema({ ...fields }, { options })
const Model  = mongoose.model("ModelName", schema)
```

### Collection naming
`mongoose.model("User", UserSchema)` creates a collection named **`users`** (lowercased and pluralized automatically). Likewise `Todo` → `todos`, `SubTodo` → `subtodos`.

### `timestamps: true`
Adds two fields automatically:
- `createdAt`: set when the document is first saved
- `updatedAt`: refreshed on every update

### `_id`
Every document automatically gets a unique `_id` of type `ObjectId`. Relationships between documents are built using these IDs.

---

## The Models in This Project

### 1. User
```js
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true, lowercase: true },
    email:    { type: String, required: true, lowercase: true, unique: true },
    password: { type: String, required: true },
}, { timestamps: true })

export const User = mongoose.model("User", UserSchema)
```
- `required: true`: the document can't be saved without this field.
- `unique: true`: creates a unique **index** in MongoDB. Duplicates are rejected.
- `lowercase: true`: the value is converted to lowercase before saving (`"Rahul"` → `"rahul"`). Good for emails and usernames, so `A@x.com` and `a@x.com` aren't treated as different.

### 2. Todo
```js
const todoSchema = new mongoose.Schema({
    content:    { type: String, required: true },
    isComplete: { type: Boolean, default: false },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    subTodos:   [{ type: mongoose.Schema.Types.ObjectId, ref: "SubTodo" }]
}, { timestamps: true })

export const Todo = mongoose.model("Todo", todoSchema)
```
- `default: false`: if `isComplete` isn't provided, it becomes `false`.
- `createdBy`: stores a **User's `_id`**, a reference to the `users` collection.
- `subTodos`: an **array** of SubTodo `_id`s (one-to-many).

### 3. SubTodo
```js
const subTodoSchema = new mongoose.Schema({
    title:      { type: String, required: true },
    isComplete: { type: Boolean, default: false },
    createdBy:  { type: mongoose.Schema.Types.ObjectId, ref: "User" }
}, { timestamps: true })

export const SubTodo = mongoose.model("SubTodo", subTodoSchema)
```
A smaller task that belongs to a Todo and was created by a User.

---

## Relationships Explained

### Referencing (used here)
Store another document's `_id` and point to it with `ref`.

```js
createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"      // must match the name given in mongoose.model("User", ...)
}
```

Example stored document:
```json
{
  "_id": "665f...a1",
  "content": "Learn Mongoose",
  "isComplete": false,
  "createdBy": "665f...b7",
  "subTodos": ["665f...c1", "665f...c2"]
}
```

### Embedding (alternative)
Nest the data directly inside the parent document.

```json
{
  "content": "Learn Mongoose",
  "subTodos": [
    { "title": "Read docs", "isComplete": true },
    { "title": "Build schema", "isComplete": false }
  ]
}
```

### Referencing vs Embedding

| | Referencing | Embedding |
|---|---|---|
| Data lives | In separate collections | Inside the parent |
| Read speed | Needs `populate()` (extra query) | One query |
| Data duplication | None | Possible |
| Update a child independently | Easy | Harder |
| Document size limit (16 MB) | Not a concern | Can become a problem |
| Best for | Large, shared, frequently changing data | Small, tightly coupled data read together |

**Rule of thumb:** embed when data is small, always read together with the parent, and not shared. Reference when data is large, grows without bound, is shared, or is queried on its own.

### Relationship types
- **One-to-one**: a user has one profile.
- **One-to-many**: a user has many todos (`createdBy` on the Todo, or an array on the User).
- **Many-to-many**: students and courses (arrays of references on both sides, or a join collection).

### Where to put the reference?
In this project the Todo holds both `createdBy` (child → parent) and `subTodos` (parent → children). Storing only the child → parent reference (`SubTodo.todo`) is often enough and avoids keeping two sides in sync. The array on the parent is handy when you want to `populate` all children in one go, but it must be updated whenever a SubTodo is added or removed.

---

## Schema Options Cheat Sheet

| Option | Applies to | What it does |
|--------|-----------|--------------|
| `type` | all | Data type (`String`, `Number`, `Boolean`, `Date`, `ObjectId`, `Array`, `Buffer`, `Mixed`) |
| `required` | all | Field must exist (`true` or `[true, "custom message"]`) |
| `default` | all | Value used when none is provided |
| `unique` | all | Creates a unique index |
| `ref` | ObjectId | Which model the ID points to (needed for `populate`) |
| `lowercase` / `uppercase` | String | Transforms case |
| `trim` | String | Removes surrounding whitespace |
| `minlength` / `maxlength` | String | Length validation |
| `match` | String | Regex validation |
| `enum` | String | Allowed values only |
| `min` / `max` | Number, Date | Range validation |
| `select: false` | all | Excludes the field from query results by default (useful for passwords) |
| `index: true` | all | Creates an index for faster lookups |

Example with validation:
```js
password: {
    type: String,
    required: [true, "Password is required"],
    minlength: [6, "Password must be at least 6 characters"],
    select: false
}
```

---

## Querying: CRUD and populate()

> These examples assume the models are imported and Mongoose is connected to MongoDB.

### Create
```js
const user = await User.create({ username: "rahul", email: "r@x.com", password: "hashed" })
const todo = await Todo.create({ content: "Learn Mongoose", createdBy: user._id })
```

### Read
```js
await Todo.find()                                  // all
await Todo.find({ isComplete: false })             // filter
await Todo.findById(id)                            // by _id
await Todo.findOne({ content: "Learn Mongoose" })  // first match
```

### Update
```js
await Todo.findByIdAndUpdate(id, { isComplete: true }, { new: true })
// { new: true } returns the updated document instead of the old one
```

### Delete
```js
await Todo.findByIdAndDelete(id)
```

### populate(): replace IDs with real documents
Without populate, `createdBy` is just an ID. With it, you get the full document.

```js
const todo = await Todo.findById(id)
    .populate("createdBy", "username email")   // only these fields
    .populate("subTodos")

// todo.createdBy → { _id, username, email }
// todo.subTodos  → [ { title, isComplete, ... }, ... ]
```

Nested populate:
```js
await Todo.find().populate({
    path: "subTodos",
    populate: { path: "createdBy", select: "username" }
})
```

---

## Intermediate Topics

### 1. Indexes
`unique: true` creates an index. Indexes make lookups fast but slow writes slightly and use memory. Add them on fields you query often:
```js
todoSchema.index({ createdBy: 1, isComplete: 1 })
```

### 2. Middleware (hooks)
Functions that run before or after certain operations.
```js
import bcrypt from "bcrypt"

UserSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next()
    this.password = await bcrypt.hash(this.password, 10)
    next()
})
```

### 3. Instance methods
Methods available on each document.
```js
UserSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password)
}
```

### 4. Static methods
Methods available on the model itself.
```js
todoSchema.statics.findPending = function () {
    return this.find({ isComplete: false })
}
```

### 5. Virtuals
Computed fields that aren't stored in the database.
```js
todoSchema.virtual("subTodoCount").get(function () {
    return this.subTodos.length
})
```

### 6. Validation
- Built-in: `required`, `min`, `max`, `enum`, `match`.
- Custom:
```js
email: {
    type: String,
    validate: {
        validator: v => /^\S+@\S+\.\S+$/.test(v),
        message: "Invalid email"
    }
}
```

### 7. Cascade delete
Mongoose does not automatically delete referenced documents. If you delete a Todo, its SubTodos remain unless you remove them yourself (e.g. in a `pre("findOneAndDelete")` hook or in your controller).

### 8. Connecting to MongoDB
```js
import mongoose from "mongoose"

await mongoose.connect(process.env.MONGODB_URI)
```
Keep the connection string in a `.env` file, never in the code.

### 9. CommonJS vs ES Modules
- CommonJS: `require()` / `module.exports`
- ES Modules: `import` / `export`

Node treats `.js` files as CommonJS by default. To use `import`/`export`, add `"type": "module"` to `package.json`. **Pick one style for the whole project.**

---

## Known Issues / Fixes

These are mistakes in the current code worth fixing:

1. **Typo in `todoSchema`**: `typeof: String` should be `type: String`.
   ```js
   content: { type: String, required: true }
   ```
2. **Mixed module systems**: `server.js` and `app.js` use `require`, while the models use `import`. Choose one. The simplest fix is adding `"type": "module"` to `package.json` and converting `server.js`/`app.js` to `import`/`export default` (note that relative imports then need the `.js` extension).
3. **Plain-text passwords**: never store raw passwords. Hash them with `bcrypt` (see the pre-save hook above).
4. **No database connection yet**: Mongoose models do nothing until `mongoose.connect()` is called.
5. **No `express.json()` middleware**: needed to read JSON request bodies. Add `app.use(express.json())` in `app.js`.
6. **Required `createdBy`**: currently optional. Add `required: true` if every todo must have an owner.

---

## Next Steps

- [ ] Connect to MongoDB (local or Atlas) with `dotenv`
- [ ] Add `express.json()` and routes/controllers (`/users`, `/todos`, `/subtodos`)
- [ ] Hash passwords and add authentication (JWT)
- [ ] Add input validation (e.g. Zod or Joi)
- [ ] Add error-handling middleware
- [ ] Handle cascade deletes

---

## Running the Project

```bash
npm init -y
npm install express mongoose
node server.js
```

Server runs at `http://localhost:3000`.

---

## Key Takeaways

- A **Schema** defines structure; a **Model** gives you the tools to query.
- **References** (`ObjectId` + `ref`) connect collections; `populate()` resolves them.
- Choose **embedding vs referencing** based on size, sharing and access patterns.
- `required`, `unique`, `default`, `lowercase` and `timestamps` handle most everyday needs.
- Keep `app.js` (setup) separate from `server.js` (startup).
