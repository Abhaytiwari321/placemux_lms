const express = require("express");
const router = express.Router();
const multer = require("multer");
const uploadController = require("../controllers/uploadController");

// Memory storage - files are stored in memory temporarily
const storage = multer.memoryStorage();

const upload = multer({
  storage: storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB limit
  fileFilter: (req, file, cb) => {
    // Allowed file types
    const allowedMimes = [
      "application/pdf",
      "application/zip",
      "application/x-rar-compressed",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "text/plain",
      "application/json",
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
      "image/jpeg",
      "image/png",
      "image/gif",
      "image/webp",
      "text/csv",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          `File type not allowed. Allowed types: PDF, ZIP, DOC, XLS, PPT, TXT, JSON, MP4, MOV, AVI, MKV`,
        ),
      );
    }
  },
});

// Video upload endpoint
router.post("/video", upload.single("video"), uploadController.uploadVideo);

// Test R2 connection
router.get("/test", uploadController.testR2Connection);

// File upload endpoint for lecture resources
router.post("/lecture-resource", upload.single("file"), uploadController.uploadLectureResource);

// File upload endpoint for assignments
router.post("/assignment", upload.single("file"), uploadController.uploadAssignment);

module.exports = router;
