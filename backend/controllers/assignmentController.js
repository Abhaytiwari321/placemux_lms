const Assignment = require("../models/Assignment");

const getAllAssignments = async (req, res) => {
  try {
    let query = {};
    if (req.user && req.user.role === 'student') {
      query = { 
        batch: req.user.batch, 
        $or: [
          { course: req.user.course },
          { course: { $in: [null, ""] } }
        ]
      };
    }
    const assignments = await Assignment.find(query).sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAssignmentById = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const createAssignment = async (req, res) => {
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
  } = req.body;

  if (!title || !description || !batch || !startDate || !endDate) {
    return res.status(400).json({ message: "Missing required fields" });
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
  });

  try {
    const newAssignment = await assignment.save();
    res.status(201).json(newAssignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const updateAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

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
    assignment.updatedAt = new Date();

    const updatedAssignment = await assignment.save();
    res.json(updatedAssignment);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

const deleteAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    await assignment.deleteOne();
    res.json({ message: "Assignment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  getAllAssignments,
  getAssignmentById,
  createAssignment,
  updateAssignment,
  deleteAssignment
};
