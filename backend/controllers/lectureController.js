const Lecture = require('../models/Lecture');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

const getAllLectures = async (req, res) => {
  try {
    const { fields } = req.query;
    let query = {};
    if (req.user && req.user.role === 'student') {
      query = {
        $or: [
          { publishToAll: true },
          { 
            batches: { $in: [req.user.batch] }, 
            $or: [
              { course: req.user.course },
              { course: { $in: [null, ""] } }
            ] 
          }
        ]
      };
    }
    
    let dbQuery = Lecture.find(query).sort({ createdAt: -1 });
    if (fields) {
      dbQuery = dbQuery.select(fields.split(',').join(' '));
    }
    
    const lectures = await dbQuery;
    return sendSuccess(res, SUCCESS.OK.status, "Lectures fetched successfully", lectures, lectures.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getLectureById = async (req, res) => {
  try {
    const lecture = await Lecture.findById(req.params.id);
    if (!lecture) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Lecture not found", "LECTURE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Lecture fetched successfully", lecture);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createLecture = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishLectures permission can create lectures
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishLectures)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to publish lectures', 'FORBIDDEN');
    }

    const lecture = new Lecture(req.body);
    const newLecture = await lecture.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Lecture created successfully", newLecture);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const updateLecture = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishLectures permission can update
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishLectures)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to edit lectures', 'FORBIDDEN');
    }

    const lecture = await Lecture.findByIdAndUpdate(
      req.params.id,
      { ...req.body, updatedAt: new Date() },
      { new: true }
    );
    if (!lecture) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Lecture not found", "LECTURE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Lecture updated successfully", lecture);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const deleteLecture = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishLectures permission can delete
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishLectures)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to delete lectures', 'FORBIDDEN');
    }

    const lecture = await Lecture.findByIdAndDelete(req.params.id);
    if (!lecture) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Lecture not found", "LECTURE_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Lecture deleted successfully");
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  getAllLectures,
  getLectureById,
  createLecture,
  updateLecture,
  deleteLecture
};
