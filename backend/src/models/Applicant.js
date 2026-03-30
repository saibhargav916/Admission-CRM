const mongoose = require("mongoose");

const applicantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  phone: String,
  category: { type: String, enum: ["GM", "SC", "ST", "OBC"] },
  entryType: { type: String, enum: ["Regular", "Lateral"] },
  quota: { type: String, enum: ["KCET", "COMEDK", "MANAGEMENT"] },
  marks: Number,
  programId: { type: mongoose.Schema.Types.ObjectId, ref: "Program" },
  documentsStatus: { type: String, enum: ["Pending", "Submitted", "Verified"], default: "Pending" },
  feeStatus: { type: String, enum: ["Pending", "Paid"], default: "Pending" },
  allotmentNumber: { type: String, default: null },
  isSupernumerary: { type: Boolean, default: false },
  admissionNumber: { type: String, default: null, unique: true, sparse: true },
  isAllocated: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Applicant", applicantSchema);
