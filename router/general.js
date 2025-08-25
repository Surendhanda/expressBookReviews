const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;

const public_users = express.Router();
const BASE = "http://localhost:5000";

public_users.post("/register", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }
  if (isValid(username)) {
    return res.status(409).json({ message: "User already exists" });
  }
  users.push({ username, password });
  return res.status(201).json({ message: "User registered successfully" });
});

public_users.get('/', (req, res) => {
  return res.json(books);
});

public_users.get('/isbn/:isbn', (req, res) => {
  const { isbn } = req.params;
  if (!isbn || !books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.json({ [isbn]: books[isbn] });
});

public_users.get('/author/:author', (req, res) => {
  const authorQ = req.params.author?.toLowerCase();
  if (!authorQ) {
    return res.status(400).json({ message: "Author is required" });
  }
  const result = Object.entries(books)
    .filter(([, book]) => book.author.toLowerCase() === authorQ)
    .reduce((acc, [id, book]) => { acc[id] = book; return acc; }, {});
  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: "No books by that author" });
  }
  return res.json(result);
});

public_users.get('/title/:title', (req, res) => {
  const titleQ = req.params.title?.toLowerCase();
  if (!titleQ) {
    return res.status(400).json({ message: "Title is required" });
  }
  const result = Object.entries(books)
    .filter(([, book]) => book.title.toLowerCase() === titleQ)
    .reduce((acc, [id, book]) => { acc[id] = book; return acc; }, {});
  if (Object.keys(result).length === 0) {
    return res.status(404).json({ message: "No books with that title" });
  }
  return res.json(result);
});

public_users.get('/review/:isbn', (req, res) => {
  const { isbn } = req.params;
  if (!isbn || !books[isbn]) {
    return res.status(404).json({ message: "Book not found" });
  }
  return res.json(books[isbn].reviews || {});
});

public_users.get('/isbns', (req, res) => {
  res.json(Object.keys(books));
});

public_users.get('/authors', (req, res) => {
  const authors = [...new Set(Object.values(books).map(b => b.author))];
  res.json(authors);
});

public_users.get('/titles', (req, res) => {
  const titles = Object.values(books).map(b => b.title);
  res.json(titles);
});

/* --------- Tasks 10–13 using Axios --------- */

// Task 10: Get all books (async/await)
public_users.get('/async/books', async (req, res) => {
  try {
    const { data } = await axios.get(`${BASE}/`);
    res.json(data);
  } catch (err) {
    res.status(err.response?.status || 500).json({ message: "Error fetching books" });
  }
});

// Task 11: Search by ISBN (Promises)
public_users.get('/promise/isbn/:isbn', (req, res) => {
  const { isbn } = req.params;
  axios.get(`${BASE}/isbn/${encodeURIComponent(isbn)}`)
    .then(r => res.json(r.data))
    .catch(err => res.status(err.response?.status || 500)
      .json({ message: err.response?.data?.message || "Error fetching by ISBN" }));
});

// Task 12: Search by Author (async/await)
public_users.get('/async/author/:author', async (req, res) => {
  const author = req.params.author;
  try {
    const { data } = await axios.get(`${BASE}/author/${encodeURIComponent(author)}`);
    res.json(data);
  } catch (err) {
    res.status(err.response?.status || 500)
       .json({ message: err.response?.data?.message || "Error fetching by author" });
  }
});

// Task 13: Search by Title (Promises)
public_users.get('/promise/title/:title', (req, res) => {
  const title = req.params.title;
  axios.get(`${BASE}/title/${encodeURIComponent(title)}`)
    .then(r => res.json(r.data))
    .catch(err => res.status(err.response?.status || 500)
      .json({ message: err.response?.data?.message || "Error fetching by title" }));
});

module.exports = { general: public_users };
