const Campus = require("../models/Campus");

exports.createCampus = async (req, res) => {
  const data = await Campus.create(req.body);
  res.status(201).json(data);
};

exports.getCampus = async (req, res) => {
  const data = await Campus.find().populate("institutionId");
  res.json(data);
};