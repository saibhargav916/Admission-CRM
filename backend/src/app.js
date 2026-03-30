const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const { protect } = require("./middlewares/authMiddleware");

const authRoutes = require("./routes/authRoutes");
const institutionRoutes = require("./routes/institutionRoutes");
const campusRoutes = require("./routes/campusRoutes");
const departmentRoutes = require("./routes/departmentRoutes");
const programRoutes = require("./routes/programRoutes");
const applicantRoutes = require("./routes/applicantRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/applicants", applicantRoutes);
app.use("/api/institutions", protect, institutionRoutes);
app.use("/api/campus", protect, campusRoutes);
app.use("/api/departments", protect, departmentRoutes);
app.use("/api/programs", protect, programRoutes);

module.exports = app;
