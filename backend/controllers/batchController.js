const Batch = require('../models/Batch');
const Course = require('../models/Course');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

const getAllBatches = async (req, res) => {
  try {
    const batches = await Batch.find().sort({ name: 1 });
    return sendSuccess(res, SUCCESS.OK.status, "Batches fetched successfully", batches, batches.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createBatch = async (req, res) => {
  try {
    // RBAC Check: Only admins can create batches
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can create batches', 'FORBIDDEN');
    }

    const batch = new Batch({
      name: req.body.name,
      description: req.body.description,
      courses: req.body.courses || []
    });

    const newBatch = await batch.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Batch created successfully", newBatch);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const updateBatch = async (req, res) => {
  try {
    // RBAC Check: Only admins can update batches
    if (req.user.role !== 'admin') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: Only admins can update batches', 'FORBIDDEN');
    }

    const { id } = req.params;
    const { courses } = req.body;
    
    console.log(`Updating batch ${id} with courses:`, courses);
    
    const batch = await Batch.findById(id);
    if (!batch) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Batch not found", "BATCH_NOT_FOUND");
    
    // Merge new courses with existing ones, ensuring no duplicates
    const updatedCourses = [...new Set([...(batch.courses || []), ...(courses || [])])];
    
    batch.courses = updatedCourses;
    await batch.save();
    
    return sendSuccess(res, SUCCESS.OK.status, "Batch updated successfully", batch);
  } catch (err) {
    console.error('Update batch error:', err);
    return sendError(res, 400, err.message);
  }
};

const getBatchCourses = async (req, res) => {
  try {
    const batchName = req.params.name;
    // If it's a generic request or no batch specified, return all
    if (!batchName) {
      const courses = await Course.find().sort({ code: 1 });
      return sendSuccess(res, SUCCESS.OK.status, "Courses fetched successfully", courses, courses.length);
    }
    const batch = await Batch.findOne({ name: batchName });
    if (!batch) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Batch not found", "BATCH_NOT_FOUND");
    const courses = await Course.find({ code: { $in: batch.courses } }).sort({ code: 1 });
    return sendSuccess(res, SUCCESS.OK.status, "Batch courses fetched successfully", courses, courses.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  getAllBatches,
  createBatch,
  updateBatch,
  getBatchCourses
};
