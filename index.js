const express = require('express');
const jwt = require('jsonwebtoken');
const session = require('express-session');

const { authenticated: customer_routes } = require('./router/auth_users');
const { general: genl_routes } = require('./router/general');

const app = express();
app.use(express.json());

app.use(
  "/customer",
  session({
    secret: "fingerprint_customer",
    resave: true,
    saveUninitialized: true
  })
);

app.use("/customer/auth/*", (req, res, next) => {
  if (!req.session.authorization) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  const token = req.session.authorization.accessToken;
  try {
    jwt.verify(token, "access");
    next();
  } catch (err) {
    return res.status(403).json({ message: "Invalid or expired token" });
  }
});

const PORT = process.env.PORT || 5000;

app.use("/customer", customer_routes);
app.use("/", genl_routes);

app.use((req, res) => res.status(404).json({ message: "Route not found" }));

app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
