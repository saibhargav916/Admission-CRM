const express = require("express");
const router = express.Router();
const {
  createCampus,
  getCampus
} = require("../controllers/CampusController");

router.post("/", createCampus);
router.get("/", getCampus);

module.exports = router;