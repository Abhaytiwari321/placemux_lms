const express = require("express");
const router = express.Router();
const assignmentController = require("../controllers/assignmentController");

// Get all assignments
router.get("/", assignmentController.getAllAssignments);

// Get assignment by ID
router.get("/:id", assignmentController.getAssignmentById);

// Create new assignment
router.post("/", assignmentController.createAssignment);

// Update assignment
router.put("/:id", assignmentController.updateAssignment);

// Delete an assignment
router.delete("/:id", assignmentController.deleteAssignment);

module.exports = router;
