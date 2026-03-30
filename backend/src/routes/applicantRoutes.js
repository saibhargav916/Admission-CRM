const express = require("express");
const router = express.Router();
const {
  createApplicant, getApplicants, allocateSeat,
  updateFeeStatus, confirmAdmission, updateApplicant,
  getDashboard, getSeatAvailability
} = require("../controllers/ApplicantController");
const { protect, allow } = require("../middlewares/authMiddleware");

router.get("/dashboard", protect, getDashboard);
router.get("/seats/:programId", protect, getSeatAvailability);
router.get("/", protect, getApplicants);
router.post("/", protect, allow("Admin", "AdmissionOfficer"), createApplicant);
router.patch("/:id", protect, allow("Admin", "AdmissionOfficer"), updateApplicant);
router.post("/allocate", protect, allow("Admin", "AdmissionOfficer"), allocateSeat);
router.post("/fee", protect, allow("Admin", "AdmissionOfficer"), updateFeeStatus);
router.post("/confirm", protect, allow("Admin", "AdmissionOfficer"), confirmAdmission);

module.exports = router;
