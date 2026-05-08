const Submission = require('../models/Submission');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

const getAllSubmissions = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors can see all submissions
    if (req.user.role !== 'admin' && req.user.role !== 'instructor') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }
    const submissions = await Submission.find().populate('studentId assignmentId').sort({ createdAt: -1 });
    return sendSuccess(res, SUCCESS.OK.status, "Submissions fetched successfully", submissions, submissions.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getSubmissionsByAssignmentId = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors can see all submissions for an assignment
    if (req.user.role !== 'admin' && req.user.role !== 'instructor') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .sort({ createdAt: -1 });
    return sendSuccess(res, SUCCESS.OK.status, "Assignment submissions fetched successfully", submissions, submissions.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getSubmissionsByStudentId = async (req, res) => {
  try {
    // RBAC Check: Users can only see their own submissions unless they are admin/instructor
    if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }
    const submissions = await Submission.find({ studentId: req.params.studentId });
    return sendSuccess(res, SUCCESS.OK.status, "Student submissions fetched successfully", submissions, submissions.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const checkStudentSubmission = async (req, res) => {
  try {
    // RBAC Check: Users can only check their own status unless they are admin/instructor
    if (req.user.role === 'student' && req.user.id !== req.params.studentId) {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }
    const submission = await Submission.findOne({ 
      assignmentId: req.params.assignmentId,
      studentId: req.params.studentId
    });
    return sendSuccess(res, SUCCESS.OK.status, "Submission check completed", submission);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const createSubmission = async (req, res) => {
  try {
    const { assignmentId, studentId, studentName, studentEmail, answers, attachmentUrl } = req.body;
    
    // Check if already submitted
    const existing = await Submission.findOne({ assignmentId, studentId });
    if (existing) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, 'You have already submitted this assignment.', 'ALREADY_SUBMITTED');
    }

    const submission = new Submission({
      assignmentId,
      studentId,
      studentName,
      studentEmail,
      answers,
      attachmentUrl
    });
    const newSubmission = await submission.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Submission created successfully", newSubmission);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const updateSubmissionGrade = async (req, res) => {
  try {
    // RBAC Check: Only admins or instructors can grade
    if (req.user.role !== 'admin' && req.user.role !== 'instructor') {
      return sendError(res, CLIENT_ERROR.FORBIDDEN.status, 'Access denied', 'FORBIDDEN');
    }

    const { grade, feedback } = req.body;
    const submission = await Submission.findByIdAndUpdate(
      req.params.id,
      { grade, feedback, status: 'graded' },
      { new: true }
    );
    if (!submission) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Submission not found", "SUBMISSION_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Submission graded successfully", submission);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

module.exports = {
  getAllSubmissions,
  getSubmissionsByAssignmentId,
  getSubmissionsByStudentId,
  checkStudentSubmission,
  createSubmission,
  updateSubmissionGrade
};
