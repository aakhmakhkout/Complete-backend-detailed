// console.log("hello worlds"); // starting point
const express = require("express"); //Express.js is a lightweight web framework for Node.js that makes it easier to create servers, handle HTTP requests, and build APIs.

const app = express(); //It creates an Express application instance. (An instance is an individual object created from a function, class, or constructor.) It gives us methods to configure and control your backend.
/* eg. app.get()	Handle GET requests
       app.post()	Handle POST requests
       app.patch()	Handle PATCH requests
       app.delete()	Handle DELETE requests
       app.use()	Register middleware
       app.listen()	Start listening for incoming connections */

const port = 3000; //A port is a communication endpoint on a device that helps direct incoming network traffic to the correct application or service.

app.get("/", (req, res) => {
  res.send("Hello world");
});

//listen : In networking, listening means waiting for incoming network connections on a particular port.
app.listen(port, () => {
  console.log(`App listening on port ${port}`);
});
