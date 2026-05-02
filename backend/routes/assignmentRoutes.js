const express = require("express");
const router = express.Router();
const Assignment = require("../models/Assignment");

// Get all assignments
router.get("/", async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json(assignments);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get assignment by ID
router.get("/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });
    res.json(assignment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new assignment
router.post("/", async (req, res) => {
  const {
    title,
    description,
    batch,
    startDate,
    endDate,
    attachmentUrl,
    attachmentUrls,
    submissionFields,
  } = req.body;

  // Validate required fields
  if (!title || !description || !batch || !startDate || !endDate) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  const assignment = new Assignment({
    title,
    description,
    batch,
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
});

// Update assignment
router.put("/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    const {
      title,
      description,
      batch,
      startDate,
      endDate,
      attachmentUrl,
      attachmentUrls,
      submissionFields,
    } = req.body;

    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (batch) assignment.batch = batch;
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
});

// Delete an assignment
router.delete("/:id", async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment)
      return res.status(404).json({ message: "Assignment not found" });

    await assignment.deleteOne();
    res.json({ message: "Assignment deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
