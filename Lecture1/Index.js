require("dotenv").config();

// console.log("hello worlds"); // starting point
const express = require("express"); //Express.js is a lightweight web framework for Node.js that makes it easier to create servers, handle HTTP requests, and build APIs.

const app = express(); //It creates an Express application instance. (An instance is an individual object created from a function, class, or constructor.) It gives us methods to configure and control your backend.
/* eg. app.get()	Handle GET requests
       app.post()	Handle POST requests
       app.patch()	Handle PATCH requests
       app.delete()	Handle DELETE requests
       app.use()	Register middleware
       app.listen()	Start listening for incoming connections */

// const port = 3000; //A port is a communication endpoint on a device that helps direct incoming network traffic to the correct application or service.

const githubData = {
  login: "aakhmakhkout",
  id: 117374518,
  node_id: "U_kgDOBv7-Ng",
  avatar_url: "https://avatars.githubusercontent.com/u/117374518?v=4",
  gravatar_id: "",
  url: "https://api.github.com/users/aakhmakhkout",
  html_url: "https://github.com/aakhmakhkout",
  followers_url: "https://api.github.com/users/aakhmakhkout/followers",
  following_url:
    "https://api.github.com/users/aakhmakhkout/following{/other_user}",
  gists_url: "https://api.github.com/users/aakhmakhkout/gists{/gist_id}",
  starred_url:
    "https://api.github.com/users/aakhmakhkout/starred{/owner}{/repo}",
  subscriptions_url: "https://api.github.com/users/aakhmakhkout/subscriptions",
  organizations_url: "https://api.github.com/users/aakhmakhkout/orgs",
  repos_url: "https://api.github.com/users/aakhmakhkout/repos",
  events_url: "https://api.github.com/users/aakhmakhkout/events{/privacy}",
  received_events_url:
    "https://api.github.com/users/aakhmakhkout/received_events",
  type: "User",
  user_view_type: "public",
  site_admin: false,
  name: "aakhmakhkout",
  company: null,
  blog: "",
  location: "kashmir",
  email: null,
  hireable: true,
  bio: "Learning code + Life",
  twitter_username: null,
  public_repos: 24,
  public_gists: 0,
  followers: 763,
  following: 2772,
  created_at: "2022-11-03T14:55:18Z",
  updated_at: "2026-11-20T21:54:56Z",
};

app.get("/", (req, res) => {
  res.send("Hello world");
});

app.get("/about", (req, res) => {
  res.send("This is about page for the demo app");
});

app.get("/githubdata", (req, res) => {
  res.json(githubData);
});

app.get("/login", (req, res) => {
  res.send("<h1>This is the demo login page</h1>");
});
//listen : In networking, listening means waiting for incoming network connections on a particular port.
app.listen(process.env.PORT, () => {
  console.log(`App listening on port ${process.env.PORT}`);
});
