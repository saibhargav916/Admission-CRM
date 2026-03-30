const mongoose = require("mongoose");

const campusSchema = new mongoose.Schema({
  name: { type: String, required: true },
  institutionId: { type: mongoose.Schema.Types.ObjectId, ref: "Institution" }
});

module.exports = mongoose.model("Campus", campusSchema);