const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");

const regd_users = express.Router();
let users = [];

const JWT_SECRET = "access";

const isValid = (username) => {
  if (!username) return false;
  return users.some(user => user.username === username);
};

const authenticatedUser = (username, password) => {
  if (!username || !password) return false;
  return users.some(user => user.username === username && user.password === password);
};

regd_users.post("/login", (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: "Username and password required" });
  }
  if (!authenticatedUser(username, password)) {
    return res.status(401).json({ message: "Invalid username or password" });
  }
  const accessToken = jwt.sign({ username }, JWT_SECRET, { expiresIn: "1h" });
  req.session.authorization = { accessToken, username };
  return res.json({ message: "Login successful", token: accessToken });
});

regd_users.put("/auth/review/:isbn", (req, res) => {
  const auth = req.session.authorization;
  if (!auth || !auth.accessToken) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  let username;
  try {
    username = jwt.verify(auth.accessToken, JWT_SECRET).username;
  } catch {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
  const { isbn } = req.params;
  const { review } = req.body || {};
  if (!books[isbn]) return res.status(404).json({ message: "Book not found" });
  if (!books[isbn].reviews) books[isbn].reviews = {};
  if (!review || !review.trim()) {
    if (books[isbn].reviews[username]) {
      delete books[isbn].reviews[username];
      return res.json({ message: "Review deleted", isbn });
    }
    return res.status(404).json({ message: "No review found to delete" });
  }
  books[isbn].reviews[username] = review.trim();
  return res.json({ message: "Review added/updated", isbn, review: books[isbn].reviews[username] });
});

regd_users.delete("/auth/review/:isbn", (req, res) => {
  const auth = req.session.authorization;
  if (!auth || !auth.accessToken) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  let username;
  try {
    username = jwt.verify(auth.accessToken, JWT_SECRET).username;
  } catch {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
  const { isbn } = req.params;
  const book = books[isbn];
  if (!book) return res.status(404).json({ message: "Book not found" });
  if (book.reviews && book.reviews[username]) {
    delete book.reviews[username];
    return res.json({ message: "Review deleted", isbn });
  }
  return res.status(404).json({ message: "No review found to delete" });
});

module.exports = { authenticated: regd_users, isValid, users };
