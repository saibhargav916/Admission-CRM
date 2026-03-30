const Institution = require("../models/Institution");

exports.createInstitution = async (req, res) => {
  try {
    const data = await Institution.create(req.body);
    res.status(201).json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

exports.getInstitutions = async (req, res) => {
  const data = await Institution.find();
  res.json(data);
};