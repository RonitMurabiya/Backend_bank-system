const express = require("express");
const router = express.Router();
const authControllers = require("../controllers/auth.controller");

// POST: api/auth/register
router.post("/register", authControllers.userRegister);

// POST: api/auth/login
router.post("/login", authControllers.userLogin);

// POST: api/auth/logout
router.post("/logout", authControllers.userLogout);

module.exports = router;
