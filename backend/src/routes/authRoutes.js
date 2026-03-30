const express = require("express");
const router = express.Router();
const { register, login, getMe, getUsers, deleteUser } = require("../controllers/AuthController");
const { protect, allow } = require("../middlewares/authMiddleware");

router.post("/register", register);
router.post("/login", login);
router.get("/me", protect, getMe);
router.get("/users", protect, allow("Admin"), getUsers);
router.delete("/users/:id", protect, allow("Admin"), deleteUser);

module.exports = router;
