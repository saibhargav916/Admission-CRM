const mongoose = require("mongoose");

const institutionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  totalCapacity: { type: Number, default: 0 },
  capCategory: { type: String, default: "" }
});

module.exports = mongoose.model("Institution", institutionSchema);
