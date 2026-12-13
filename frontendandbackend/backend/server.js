// const express = require("express")
import express from "express"

const app = express()

// app.get("/", (req, res) => {
//     res.send("server is ready")
// })

app.get("/api/quotes", (req, res)=> {
    const quotes = [
  {
    id: 1,
    title: "The Power of Now",
    quote: "Realize deeply that the present moment is all you ever have."
  },
  {
    id: 2,
    title: "Man's Search for Meaning",
    quote: "When we are no longer able to change a situation, we are challenged to change ourselves."
  },
  {
    id: 3,
    title: "The Alchemist",
    quote: "And, when you want something, all the universe conspires in helping you to achieve it."
  },
  {
    id: 4,
    title: "Meditations",
    quote: "You have power over your mind — not outside events. Realize this, and you will find strength."
  },
  {
    id: 5,
    title: "The Art of War",
    quote: "In the midst of chaos, there is also opportunity."
  },
  {
    id: 6,
    title: "Walden",
    quote: "It is not enough to be busy. So are the ants. The question is: What are we busy about?"
  },
  {
    id: 7,
    title: "Siddhartha",
    quote: "Wisdom cannot be imparted. Wisdom that a wise man attempts to impart always sounds like foolishness to someone else."
  },
  {
    id: 8,
    title: "The Prophet",
    quote: "Your joy is your sorrow unmasked."
  },
  {
    id: 9,
    title: "Thus Spoke Zarathustra",
    quote: "He who has a why to live can bear almost any how."
  },
  {
    id: 10,
    title: "The Tao Te Ching",
    quote: "Knowing others is intelligence; knowing yourself is true wisdom. Mastering others is strength; mastering yourself is true power."
  }
];
res.send(quotes)
})
const port = process.env.PORT || 3000
app.listen(port, ()=> {
    console.log("server running on port 3000")
})