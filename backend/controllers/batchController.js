const Batch = require('../models/Batch');

const getAllBatches = async (req, res) => {
  try {
    const batches = await Batch.find().sort({ name: 1 });
    res.json(batches);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createBatch = async (req, res) => {
  const batch = new Batch({
    name: req.body.name,
    description: req.body.description
  });

  try {
    const newBatch = await batch.save();
    res.status(201).json(newBatch);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

module.exports = {
  getAllBatches,
  createBatch
};
