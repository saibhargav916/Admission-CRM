const express = require("express");
const router = express.Router();
const {
  createInstitution,
  getInstitutions
} = require("../controllers/InstitutionController");

router.post("/", createInstitution);
router.get("/", getInstitutions);

module.exports = router;