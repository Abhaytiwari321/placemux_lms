const Course = require('../models/Course');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS } = require('../utils/responseCode');

const getAllCourses = async (req, res) => {
  try {
    const courses = await Course.find().sort({ code: 1 });
    return sendSuccess(res, SUCCESS.OK.status, "Courses fetched successfully", courses, courses.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createCourse = async (req, res) => {
  try {
    // RBAC Check: Only admins can create courses
    if (req.user.role !== 'admin') {
      return sendError(res, 403, 'Access denied: Only admins can create courses', 'FORBIDDEN');
    }

    const course = new Course({
      name: req.body.name,
      code: req.body.code
    });

    const newCourse = await course.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Course created successfully", newCourse);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

module.exports = {
  getAllCourses,
  createCourse
};
