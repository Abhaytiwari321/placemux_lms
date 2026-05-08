const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  batch: { type: String },
  publishToAll: { type: Boolean, default: false },
  url: { type: String },
  attachments: [{
    name: String,
    url: String,
    fileType: String
  }],
  instructorId: { type: String },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Resource', resourceSchema);
