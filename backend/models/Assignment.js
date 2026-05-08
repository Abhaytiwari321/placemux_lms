const mongoose = require("mongoose");

const submissionFieldSchema = new mongoose.Schema(
  {
    _id: mongoose.Schema.Types.ObjectId,
    name: { type: String, required: true }, // 'github', 'live', 'other', 'attachment'
    label: { type: String, required: true }, // Display label
    type: { type: String, required: true }, // 'link', 'file'
    required: { type: Boolean, default: false },
    placeholder: { type: String, default: "" },
  },
  { _id: false },
);

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true }, // Rich HTML from Quill
  batch: { type: String }, // Optional if publishToAll is true
  publishToAll: { type: Boolean, default: false },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  course: { type: String, default: "" }, // Added course field
  attachmentUrl: { type: String, default: "" }, // Cloudinary URL (legacy)
  attachmentUrls: [{ url: String, name: String }], // Array of attachments
  submissionFields: [submissionFieldSchema], // Configuration of what students need to submit
  instructorId: { type: String, default: "mock-instructor" }, // Using mock id for now
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Assignment", assignmentSchema);
