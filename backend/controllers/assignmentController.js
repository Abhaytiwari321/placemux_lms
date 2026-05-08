const Assignment = require("../models/Assignment");
const { sendSuccess } = require("../utils/successHandler");
const { sendError } = require("../utils/errorHandler");
const { SUCCESS, CLIENT_ERROR } = require("../utils/responseCode");

const getAllAssignments = async (req, res) => {
  try {
    const { fields } = req.query;
    let query = {};
    if (req.user && req.user.role === 'student') {
      query = { 
        $or: [
          { publishToAll: true },
          { 
            batch: req.user.batch,
            $or: [
              { course: req.user.course },
              { course: { $in: [null, ""] } }
            ]
          }
        ]
      };
    }
    
    let dbQuery = Assignment.find(query).sort({ createdAt: -1 });
    if (fields) {
      dbQuery = dbQuery.select(fields.split(',').join(' '));
    }
    
    const assignments = await dbQuery;
    return sendSuccess(res, SUCCESS.OK.status, "Assignments fetched successfully", assignments, assignments.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Assignment not found", "ASSIGNMENT_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Assignment fetched successfully", assignment);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createAssignment = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishAssignments permission can create assignments
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishAssignments)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to publish assignments', 'FORBIDDEN');
    }

    const {
      title,
      description,
      batch,
      course,
      startDate,
      endDate,
      attachmentUrl,
      attachmentUrls,
      submissionFields,
      publishToAll,
    } = req.body;

    if (!title || !description || !batch || !startDate || !endDate) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "Missing required fields", "MISSING_FIELDS");
    }

    const assignment = new Assignment({
      title,
      description,
      batch,
      course,
      startDate,
      endDate,
      attachmentUrl: attachmentUrl || "",
      attachmentUrls: attachmentUrls || [],
      submissionFields: submissionFields || [],
      publishToAll: publishToAll || false,
    });

    const newAssignment = await assignment.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Assignment created successfully", newAssignment);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const updateAssignment = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishAssignments permission can update
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishAssignments)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to edit assignments', 'FORBIDDEN');
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Assignment not found", "ASSIGNMENT_NOT_FOUND");

    const {
      title,
      description,
      batch,
      course,
      startDate,
      endDate,
      attachmentUrl,
      attachmentUrls,
      submissionFields,
      publishToAll,
    } = req.body;

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (batch) assignment.batch = batch;
    if (course) assignment.course = course;
    if (startDate) assignment.startDate = startDate;
    if (endDate) assignment.endDate = endDate;
    if (attachmentUrl !== undefined) assignment.attachmentUrl = attachmentUrl;
    if (attachmentUrls !== undefined) assignment.attachmentUrls = attachmentUrls;
    if (submissionFields) assignment.submissionFields = submissionFields;
    if (publishToAll !== undefined) assignment.publishToAll = publishToAll;
    assignment.updatedAt = new Date();

    const updatedAssignment = await assignment.save();
    return sendSuccess(res, SUCCESS.OK.status, "Assignment updated successfully", updatedAssignment);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const deleteAssignment = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors with publishAssignments permission can delete
    if (req.user.role !== 'admin' && (req.user.role !== 'instructor' || !req.user.permissions?.publishAssignments)) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied: You do not have permission to delete assignments', 'FORBIDDEN');
    }

    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Assignment not found", "ASSIGNMENT_NOT_FOUND");

    await assignment.deleteOne();
    return sendSuccess(res, SUCCESS.OK.status, "Assignment deleted successfully");
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  getAllAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment
};
