const Batch = require('../models/Batch');
const Course = require('../models/Course');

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
    description: req.body.description,
    courses: req.body.courses || []
  });

  try {
    const newBatch = await batch.save();
    res.status(201).json(newBatch);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateBatch = async (req, res) => {
  try {
    const { id } = req.params;
    const { courses } = req.body;
    
    console.log(`Updating batch ${id} with courses:`, courses);
    
    const batch = await Batch.findById(id);
    if (!batch) return res.status(404).json({ message: "Batch not found" });
    
    // Merge new courses with existing ones, ensuring no duplicates
    const updatedCourses = [...new Set([...(batch.courses || []), ...(courses || [])])];
    
    batch.courses = updatedCourses;
    await batch.save();
    
    res.json(batch);
  } catch (err) {
    console.error('Update batch error:', err);
    res.status(400).json({ message: err.message });
  }
};

const getBatchCourses = async (req, res) => {
  try {
    const batchName = req.params.name;
    // If it's a generic request or no batch specified, return all
    if (!batchName) {
      const courses = await Course.find().sort({ code: 1 });
      return res.json(courses);
    }
    const batch = await Batch.findOne({ name: batchName });
    if (!batch) return res.status(404).json({ message: "Batch not found" });
    const courses = await Course.find({ code: { $in: batch.courses } }).sort({ code: 1 });
    res.json(courses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllBatches,
  createBatch,
  updateBatch,
  getBatchCourses
};
