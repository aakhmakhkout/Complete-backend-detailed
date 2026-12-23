# E-commerce Data Model

Practice task: design the MongoDB data model for a small e-commerce app using Mongoose. There are four models (User, Category, Product, Order). There are no routes and no database connection yet; the task is only about deciding what the data looks like and how the pieces relate.

Express basics, ESM (`"type": "module"`) and the frontend/backend split were covered in the earlier quotes README, so they are not repeated here.

## New ideas in this task

**MongoDB** is a database that stores *documents* (JSON-like objects) in *collections*. A collection is roughly a table, a document is roughly a row, but documents in one collection don't have to share the same fields.

**Mongoose** is an ODM (object-document mapper) for MongoDB in Node. MongoDB itself accepts any shape of data. Mongoose adds structure on the Node side: you describe the shape once, and it validates data before saving and gives you methods to query.

**Schema vs model.**

- A *schema* describes one document: field names, types, rules.
- A *model* is built from a schema and is what you actually use (`User.find()`, `User.create()`). It is tied to a collection.

**Data modeling** means deciding which entities exist, what fields each has, and how they connect. That is the whole content of this task.

## Layout

```
src/
  app.js                         Express app (empty so far)
  models/ecommerce/
    user.models.js
    category.models.js
    product.models.js
    order.models.js
server.js                        starts the app
```

`.models.js` is a naming convention, not something Node treats specially. It makes it obvious what a file contains when the editor has twenty tabs open.

## Relationships at a glance

```
User ──< Product        a user owns (sells) many products   (Product.owner)
Category ──< Product    a category holds many products      (Product.category)
User ──< Order          a user places many orders           (Order.customer)
Order ──< items >── Product
                        an order contains many items, each pointing at a product
```

Each arrow is stored on the "many" side as an ObjectId pointing at the "one" side.

## File by file

### `category.models.js`

```js
import mongoose from "mongoose";
// Mongoose is a default export; the whole library comes in as `mongoose`.

const CategorySchema = new mongoose.Schema({
    // new mongoose.Schema(definition, options) builds a schema.
    // First argument: the fields. Second argument: schema options.
    name: {
        type: String,        // value must be a string (Mongoose casts where it can)
        required: true       // saving without it fails validation
    },
}, { timestamps: true })
// timestamps: true makes Mongoose add and maintain two fields itself:
// createdAt (set once) and updatedAt (refreshed on every save/update).

export const Category = mongoose.model("Category", CategorySchema)
// mongoose.model(name, schema) compiles the schema into a model.
// - "Category" is the model's name. Other schemas use this exact string in `ref`.
// - Mongoose lowercases and pluralizes it to get the collection name: "categories".
// - Named export (export const), so it is imported as { Category }, with braces.
```

### `user.models.js`

```js
const UserSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,        // see below
        lowercase: true      // see below
    },
    email: { /* same options as username */ },
    password: {
        type: String,
        required: true
    }
}, { timestamps: true })

export const User = mongoose.model("User", UserSchema)   // collection: "users"
```

- **`unique: true`** is not a validator. It tells MongoDB to build a unique *index* on that field. If you try to save a second user with the same username, MongoDB rejects it with a duplicate key error (code `E11000`), not a Mongoose validation error. Handle it by catching that code.
- **`lowercase: true`** is a *setter*: Mongoose transforms the value before saving. `"AbC"` becomes `"abc"`. This also makes the unique check case-insensitive in practice, because `Ali` and `ali` end up the same string.
- **`password`** is a plain string here. In a real app it must never be stored like that; you hash it (for example with `bcrypt`) before saving.

### `product.models.js`

```js
const ProductSchema = new mongoose.Schema({
    description: { type: String, required: true },
    name:        { type: String, required: true },
    ProductImage: { type: String },
    // No `required`, so it is optional. It would hold an image URL, not the
    // image itself; files don't go inside MongoDB documents.
    price: {
        type: Number,
        default: 0,          // value used when none is given
        required: true
    },
    stock: {
        type: Number,
        default: 0
    },
    category: {
        type: mongoose.Schema.Types.ObjectId,   // see "References" below
        ref: "Category",
        required: true       // a product must belong to a category
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"          // optional: the seller
    }
}, { timestamps: true })
```

`default: 0` together with `required: true` on `price` is redundant in practice: the default fills the field, so the required check can never fail. Pick one depending on whether a product without a price should be an error (use `required` only) or free by default (use `default` only).

### `order.models.js`

```js
const itemSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product"
    },
    quantity: { type: Number, required: true }
})
// A schema that is never turned into a model. It only describes the shape of
// one line in an order, and lives *inside* the order document.

const OrderSchema = new mongoose.Schema({
    orderPrice: { type: Number, require: true },   // typo, see "Loose ends"
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    orderItems: { type: [itemSchema] },            // array of embedded items
    address: { type: String, required: true },
    status: {
        type: String,
        enum: ["PENDING", "SHIPPED", "DELIVERED", "RETURNED", "CANCELLED"],
        default: "PENDING"
    }
}, { timestamps: true })
```

- **`enum`** restricts a string to a fixed list. Anything else fails validation. It's the right tool for a status that moves through known states.
- **`default: "PENDING"`** means a new order starts in the first state without the caller specifying it.
- **`type: [itemSchema]`** is an array of subdocuments. Each subdocument automatically gets its own `_id`. If you don't need that, pass `{ _id: false }` as the second argument when creating `itemSchema`.

## The two ways to connect data

This is the main design decision in the task, and the model uses both.

**Referencing** stores another document's `_id`. `Product.category` holds a Category's id; the category's data lives in its own collection. Use it when the related thing is shared, or has its own life, or changes on its own (many products point to one category; renaming the category should update everywhere at once).

**Embedding** stores the related data inside the document. Order items live inside the order. Use it when the data belongs to exactly one parent and is always read with it. Nobody needs an order item without its order, so one read gets the whole order.

The `ref` option is just a label naming the target model. MongoDB does not enforce it like a SQL foreign key: you could save a `category` id that doesn't exist. The `ref` is what lets Mongoose follow the link later:

```js
// Not in this project yet; shows what ref is for.
const products = await Product.find().populate("category")
// each product.category is now the full Category document, not just an id
```

`populate` is Mongoose's way of replacing ids with the documents they point to.

**Price stored on the order.** `orderPrice` is saved on the order instead of being calculated from the items each time. That's intentional in most shops: a product's price changes later, but a past order's total must not.

## `server.js` and `app.js`

```js
// src/app.js
import express from "express"
const app = express()        // creates the Express application object
module.exports = app         // intended: make `app` importable elsewhere
```

```js
// server.js
import app from "./src/app"
app.listen(3000, () => { console.log("server running on port 3000") })
// listen(port, callback) starts accepting connections; the callback runs once ready.
```

Splitting the app (routes and middleware) from the server (listening on a port) is a common pattern. It lets you import `app` in tests without opening a port.

**Neither file runs as written.** I tested both:

1. `import app from "./src/app"` fails with `ERR_MODULE_NOT_FOUND`. In ESM, Node requires the file extension, so it must be `"./src/app.js"`.
2. After fixing that, it fails with `does not provide an export named 'default'`. `module.exports` is CommonJS and is ignored in an ESM file. The fix is `export default app`.

There is also no `start` script in `package.json`, so `npm start` does nothing useful; run `node server.js`.

## Loose ends

- **`require: true` on `orderPrice`** should be `required: true`. Mongoose ignores unknown options silently, so `orderPrice` is currently not validated. I checked: an order with no `orderPrice` passes validation.
- **`ProductImage`** is the only field starting with a capital letter. Field names are conventionally camelCase (`productImage`).
- **No database connection.** Nothing calls `mongoose.connect(...)`, so none of the models can save or read anything yet. That is the natural next step, with the connection string in an environment variable.
- **Passwords** need hashing before this goes near real data.
- `express` is installed but only creates an empty app; no routes use these models yet.
