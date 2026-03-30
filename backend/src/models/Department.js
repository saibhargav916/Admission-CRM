const mongoose = require("mongoose");

const departmentSchema = new mongoose.Schema({
  name: String,
  campusId: { type: mongoose.Schema.Types.ObjectId, ref: "Campus" }
});

module.exports = mongoose.model("Department", departmentSchema);