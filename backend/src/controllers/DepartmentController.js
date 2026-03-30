const Department = require("../models/Department");

exports.createDepartment = async (req, res) => {
  const data = await Department.create(req.body);
  res.status(201).json(data);
};

exports.getDepartments = async (req, res) => {
  const data = await Department.find().populate("campusId");
  res.json(data);
};