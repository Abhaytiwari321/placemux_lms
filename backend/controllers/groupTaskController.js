const GroupTask = require('../models/GroupTask');
const GroupTaskSubmission = require('../models/GroupTaskSubmission');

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
    res.status(201).json(newTask);
  } catch (err) {
    res.status(400).json({ message: err.message });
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
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTaskById = async (req, res) => {
  try {
    const task = await GroupTask.findById(req.params.id)
      .populate('assignedStudents', 'name email batch course');
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(500).json({ message: err.message });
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
    res.status(201).json(submission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const getSubmissions = async (req, res) => {
  try {
    const submissions = await GroupTaskSubmission.find({ taskId: req.params.taskId })
      .populate('studentId', 'name email batch course')
      .lean();
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateGroupTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await GroupTask.findByIdAndUpdate(id, req.body, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (err) {
    res.status(400).json({ message: err.message });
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
    if (!submission) return res.status(404).json({ message: "Submission not found" });
    res.json(submission);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteGroupTask = async (req, res) => {
  try {
    const { id } = req.params;
    await GroupTask.findByIdAndDelete(id);
    await GroupTaskSubmission.deleteMany({ taskId: id });
    res.json({ message: "Task deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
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
