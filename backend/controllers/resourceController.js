const Resource = require('../models/Resource');

const getAllResources = async (req, res) => {
  try {
    const resources = await Resource.find().sort({ createdAt: -1 });
    res.json(resources);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createResource = async (req, res) => {
  try {
    const resource = new Resource(req.body);
    const newResource = await resource.save();
    res.status(201).json(newResource);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getAllResources,
  createResource
};
