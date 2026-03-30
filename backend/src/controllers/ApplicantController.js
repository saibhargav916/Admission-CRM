const Program = require("../models/Program");
const Applicant = require("../models/Applicant");
const Department = require("../models/Department");
const Campus = require("../models/Campus");
const Institution = require("../models/Institution");

exports.createApplicant = async (req, res) => {
  try {
    const data = await Applicant.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getApplicants = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const filter = {};
    if (req.query.quota) filter.quota = req.query.quota;
    if (req.query.documentsStatus) filter.documentsStatus = req.query.documentsStatus;
    if (req.query.feeStatus) filter.feeStatus = req.query.feeStatus;
    if (req.query.isAllocated !== undefined) filter.isAllocated = req.query.isAllocated === "true";
    if (req.query.search) {
      filter.$or = [
        { name: { $regex: req.query.search, $options: "i" } },
        { email: { $regex: req.query.search, $options: "i" } }
      ];
    }

    const [data, total] = await Promise.all([
      Applicant.find(filter).populate("programId").sort({ createdAt: -1 }).skip(skip).limit(limit),
      Applicant.countDocuments(filter)
    ]);

    res.json({
      data,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.allocateSeat = async (req, res) => {
  try {
    const { applicantId } = req.body;
    const applicant = await Applicant.findById(applicantId);
    if (!applicant) return res.status(404).json({ message: "Applicant not found" });
    if (applicant.isAllocated) return res.status(400).json({ message: "Seat already allocated" });

    const program = await Program.findById(applicant.programId);
    if (!program) return res.status(404).json({ message: "Program not found" });

    // Supernumerary flow
    if (applicant.isSupernumerary) {
      if (program.supernumerarySeats === 0) {
        return res.status(400).json({ message: "No supernumerary seats configured for this program" });
      }
      if (program.filledSupernumerary >= program.supernumerarySeats) {
        return res.status(400).json({ message: `Supernumerary seats full (${program.supernumerarySeats} seats)` });
      }
      program.filledSupernumerary += 1;
      await program.save();
      applicant.isAllocated = true;
      await applicant.save();
      return res.json({
        message: "Supernumerary seat allocated successfully",
        remaining: program.supernumerarySeats - program.filledSupernumerary
      });
    }

    // Regular quota flow
    const quota = applicant.quota;
    if (program.filledSeats[quota] >= program.quotas[quota]) {
      return res.status(400).json({ message: `${quota} quota is full (${program.quotas[quota]} seats)` });
    }

    // Institution-level cap check
    const dept = await Department.findById(program.departmentId);
    if (dept) {
      const campus = await Campus.findById(dept.campusId);
      if (campus) {
        const institution = await Institution.findById(campus.institutionId);
        if (institution && institution.totalCapacity > 0) {
          // Get all programs under this institution
          const campuses = await Campus.find({ institutionId: institution._id });
          const campusIds = campuses.map((c) => c._id);
          const depts = await Department.find({ campusId: { $in: campusIds } });
          const deptIds = depts.map((d) => d._id);
          const programs = await Program.find({ departmentId: { $in: deptIds } });
          const totalFilled = programs.reduce(
            (sum, p) => sum + p.filledSeats.KCET + p.filledSeats.COMEDK + p.filledSeats.MANAGEMENT,
            0
          );
          if (totalFilled >= institution.totalCapacity) {
            return res.status(400).json({
              message: `Institution-level cap of ${institution.totalCapacity} seats reached`
            });
          }
        }
      }
    }

    program.filledSeats[quota] += 1;
    await program.save();
    applicant.isAllocated = true;
    await applicant.save();

    res.json({
      message: "Seat allocated successfully",
      remaining: program.quotas[quota] - program.filledSeats[quota]
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.updateFeeStatus = async (req, res) => {
  try {
    const { applicantId, feeStatus } = req.body;
    const applicant = await Applicant.findByIdAndUpdate(applicantId, { feeStatus }, { new: true });
    if (!applicant) return res.status(404).json({ message: "Applicant not found" });
    res.json({ message: "Fee status updated", feeStatus: applicant.feeStatus });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.confirmAdmission = async (req, res) => {
  try {
    const { applicantId } = req.body;
    const applicant = await Applicant.findById(applicantId).populate("programId");
    if (!applicant) return res.status(404).json({ message: "Applicant not found" });
    if (!applicant.isAllocated) return res.status(400).json({ message: "Seat not allocated yet" });
    if (applicant.feeStatus !== "Paid") return res.status(400).json({ message: "Fee not paid" });
    if (applicant.admissionNumber) return res.status(400).json({ message: "Already confirmed" });

    const count = await Applicant.countDocuments({
      programId: applicant.programId._id,
      admissionNumber: { $ne: null }
    });

    const { courseType, name: programName } = applicant.programId;
    const year = new Date().getFullYear();
    const suffix = applicant.isSupernumerary ? "SNQ" : applicant.quota;
    const admissionNumber = `INST/${year}/${courseType}/${programName}/${suffix}/${String(count + 1).padStart(4, "0")}`;

    applicant.admissionNumber = admissionNumber;
    await applicant.save();

    res.json({ message: "Admission confirmed", admissionNumber });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const PROTECTED = ["admissionNumber", "isAllocated", "programId"];
exports.updateApplicant = async (req, res) => {
  try {
    PROTECTED.forEach((f) => delete req.body[f]);
    const applicant = await Applicant.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!applicant) return res.status(404).json({ message: "Applicant not found" });
    res.json(applicant);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getDashboard = async (req, res) => {
  try {
    const programs = await Program.find();

    const seatMatrix = programs.map((p) => ({
      program: p.name,
      courseType: p.courseType,
      academicYear: p.academicYear,
      intake: p.intake,
      quotas: p.quotas,
      filledSeats: p.filledSeats,
      supernumerarySeats: p.supernumerarySeats,
      filledSupernumerary: p.filledSupernumerary,
      remaining: {
        KCET: p.quotas.KCET - p.filledSeats.KCET,
        COMEDK: p.quotas.COMEDK - p.filledSeats.COMEDK,
        MANAGEMENT: p.quotas.MANAGEMENT - p.filledSeats.MANAGEMENT
      },
      totalAdmitted: p.filledSeats.KCET + p.filledSeats.COMEDK + p.filledSeats.MANAGEMENT
    }));

    const totalApplicants = await Applicant.countDocuments();
    const confirmed = await Applicant.countDocuments({ admissionNumber: { $ne: null } });

    const pendingDocsList = await Applicant.find({ documentsStatus: { $ne: "Verified" } })
      .populate("programId", "name courseType")
      .select("name email quota documentsStatus programId isSupernumerary")
      .sort({ createdAt: -1 });

    const feePendingList = await Applicant.find({ isAllocated: true, feeStatus: "Pending" })
      .populate("programId", "name courseType")
      .select("name email quota feeStatus programId isSupernumerary")
      .sort({ createdAt: -1 });

    res.json({
      seatMatrix,
      totalApplicants,
      confirmed,
      pendingDocs: pendingDocsList.length,
      feePending: feePendingList.length,
      pendingDocsList,
      feePendingList
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getSeatAvailability = async (req, res) => {
  try {
    const program = await Program.findById(req.params.programId);
    if (!program) return res.status(404).json({ message: "Program not found" });
    res.json({
      quotas: program.quotas,
      filledSeats: program.filledSeats,
      supernumerarySeats: program.supernumerarySeats,
      filledSupernumerary: program.filledSupernumerary,
      remaining: {
        KCET: program.quotas.KCET - program.filledSeats.KCET,
        COMEDK: program.quotas.COMEDK - program.filledSeats.COMEDK,
        MANAGEMENT: program.quotas.MANAGEMENT - program.filledSeats.MANAGEMENT,
        SUPERNUMERARY: program.supernumerarySeats - program.filledSupernumerary
      }
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
