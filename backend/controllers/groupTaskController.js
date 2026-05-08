const GroupTask = require('../models/GroupTask');
const GroupTaskSubmission = require('../models/GroupTaskSubmission');
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

const createGroupTask = async (req, res) => {
  try {
    const { title, groupName, description, batch, assignedStudents, startDate, endDate, resources, attachmentUrls, submissionFields } = req.body;
    const newTask = new GroupTask({
      title,
      groupName,
      description,
      batch,
      assignedStudents,
      startDate,
      endDate,
      resources,
      attachmentUrls,
      submissionFields,
      instructorId: req.user.name
    });
    await newTask.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Group task created successfully", newTask);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const getGroupTasks = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'student') {
      // Find tasks where student is in assignedStudents array
      query = { assignedStudents: req.user.id };
    } else if (req.user.role === 'instructor') {
      query = { instructorId: req.user.name };
    }
    const tasks = await GroupTask.find(query).sort({ createdAt: -1 });
    return sendSuccess(res, SUCCESS.OK.status, "Group tasks fetched successfully", tasks, tasks.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await GroupTask.findById(req.params.id)
      .populate('assignedStudents', 'name email batch course');
    if (!task) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Task not found", "TASK_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Group task fetched successfully", task);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const submitTask = async (req, res) => {
  try {
    const { taskId, content, files, answers, attachmentUrl } = req.body;
    const submission = new GroupTaskSubmission({
      taskId,
      studentId: req.user.id,
      content,
      files,
      answers,
      attachmentUrl,
      status: 'submitted'
    });
    await submission.save();
    return sendSuccess(res, SUCCESS.CREATED.status, "Task submitted successfully", submission);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const getSubmissions = async (req, res) => {
  try {
    const submissions = await GroupTaskSubmission.find({ taskId: req.params.taskId })
      .populate('studentId', 'name email batch course')
      .lean();
    return sendSuccess(res, SUCCESS.OK.status, "Submissions fetched successfully", submissions, submissions.length);
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

const updateGroupTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await GroupTask.findByIdAndUpdate(id, req.body, { new: true });
    if (!task) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Task not found", "TASK_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Group task updated successfully", task);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const gradeTaskSubmission = async (req, res) => {
  try {
    const { id } = req.params;
    const { grade, feedback } = req.body;
    const submission = await GroupTaskSubmission.findByIdAndUpdate(
      id,
      { grade, feedback, status: 'graded' },
      { new: true }
    );
    if (!submission) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Submission not found", "SUBMISSION_NOT_FOUND");
    return sendSuccess(res, SUCCESS.OK.status, "Submission graded successfully", submission);
  } catch (err) {
    return sendError(res, 400, err.message);
  }
};

const deleteGroupTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await GroupTask.findByIdAndDelete(id);
    if (!task) return sendError(res, CLIENT_ERROR.NOT_FOUND.status, "Task not found", "TASK_NOT_FOUND");
    await GroupTaskSubmission.deleteMany({ taskId: id });
    return sendSuccess(res, SUCCESS.OK.status, "Task deleted successfully");
  } catch (err) {
    return sendError(res, 500, err.message);
  }
};

module.exports = {
  createGroupTask,
  getGroupTasks,
  getTaskById,
  submitTask,
  getSubmissions,
  updateGroupTask,
  gradeTaskSubmission,
  deleteGroupTask
};
