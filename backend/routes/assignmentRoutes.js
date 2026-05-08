const express = require("express");
const router = express.Router();
const assignmentController = require("../controllers/assignmentController");
const auth = require("../middleware/auth");

// Get all assignments
router.get("/", auth, assignmentController.getAllAssignments);

// Get assignment by ID
router.get("/:id", auth, assignmentController.getAssignmentById);

// Create new assignment
router.post("/", auth, assignmentController.createAssignment);

// Update assignment
router.put("/:id", auth, assignmentController.updateAssignment);

// Delete an assignment
router.delete("/:id", auth, assignmentController.deleteAssignment);

module.exports = router;
