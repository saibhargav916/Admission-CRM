const Program = require("../models/Program");

exports.getPrograms = async (req, res) => {
  const data = await Program.find();
  res.json(data);
};

exports.createProgram = async (req, res) => {
  try {
    const { intake, quotas } = req.body;

    const total =
      quotas.KCET + quotas.COMEDK + quotas.MANAGEMENT;

    // 🔥 CORE RULE
    if (total !== intake) {
      return res.status(400).json({
        message: "Quota must equal intake"
      });
    }

    const program = await Program.create(req.body);

    res.status(201).json(program);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};