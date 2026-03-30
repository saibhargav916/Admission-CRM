const mongoose = require("mongoose");

const programSchema = new mongoose.Schema({
  name: { type: String, required: true },
  departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", required: true },
  academicYear: { type: String, required: true },
  courseType: { type: String, enum: ["UG", "PG"], required: true },
  entryType: { type: String, enum: ["Regular", "Lateral"], required: true },
  admissionMode: { type: String, enum: ["Government", "Management"], required: true },
  intake: { type: Number, required: true },
  quotas: {
    KCET: Number,
    COMEDK: Number,
    MANAGEMENT: Number
  },
  filledSeats: {
    KCET: { type: Number, default: 0 },
    COMEDK: { type: Number, default: 0 },
    MANAGEMENT: { type: Number, default: 0 }
  },
  supernumerarySeats: { type: Number, default: 0 },
  filledSupernumerary: { type: Number, default: 0 }
}, { timestamps: true });

module.exports = mongoose.model("Program", programSchema);
