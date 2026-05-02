const express = require("express");
const router = express.Router();
const multer = require("multer");
const cloudinary = require("../utils/cloudinary");
const streamifier = require("streamifier");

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

// Upload file to Cloudinary
const uploadToCloudinary = (fileBuffer, fileName, folder, resourceType = "auto") => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        resource_type: resourceType,
        public_id: fileName, // Keep full filename
        use_filename: true,
        unique_filename: true
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      },
    );

    streamifier.createReadStream(fileBuffer).pipe(stream);
  });
};

// Video upload endpoint
router.post("/video", upload.single("video"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // Check if file is video
    const videoMimes = [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
    ];
    if (!videoMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ message: "Only video files are allowed" });
    }

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.originalname,
      "lms_videos",
    );

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      message: "Video uploaded successfully",
    });
  } catch (error) {
    console.error("Video upload error:", error);
    res.status(500).json({
      message: "Upload failed",
      error: error.message || error,
    });
  }
});

// Test Cloudinary connection
router.get("/test", async (req, res) => {
  try {
    console.log("Testing Cloudinary connection...");
    console.log(
      "Cloud Name:",
      process.env.CLOUDINARY_CLOUD_NAME ? "✓ Set" : "✗ Not set",
    );
    console.log(
      "API Key:",
      process.env.CLOUDINARY_API_KEY ? "✓ Set" : "✗ Not set",
    );
    console.log(
      "API Secret:",
      process.env.CLOUDINARY_API_SECRET ? "✓ Set" : "✗ Not set",
    );

    // Try to get API usage
    const apiUsage = await cloudinary.api.usage();

    res.json({
      status: "success",
      message: "Cloudinary is connected and working",
      cloudName: process.env.CLOUDINARY_CLOUD_NAME,
      usage: {
        resources: apiUsage.resources_count,
        bandwidth: apiUsage.bandwidth_usage,
      },
    });
  } catch (error) {
    console.error("Cloudinary test error:", error);
    res.status(500).json({
      status: "error",
      message: "Cloudinary connection failed",
      error: error.message,
    });
  }
});

// File upload endpoint for assignments
router.post("/assignment", upload.single("file"), async (req, res) => {
  try {
    console.log("Assignment upload request received");
    console.log(
      "File details:",
      req.file
        ? {
            originalname: req.file.originalname,
            mimetype: req.file.mimetype,
            size: req.file.size,
          }
        : "No file",
    );

    if (!req.file) {
      console.log("No file in request");
      return res.status(400).json({ message: "No file uploaded" });
    }

    console.log(`Uploading file: ${req.file.originalname} to Cloudinary...`);

    const result = await uploadToCloudinary(
      req.file.buffer,
      req.file.originalname,
      "lms_assignments",
      "auto" // Changed from 'raw' to 'auto' to allow Cloudinary to handle PDFs correctly
    );

    console.log("File uploaded successfully:", {
      url: result.secure_url,
      publicId: result.public_id,
    });

    res.json({
      url: result.secure_url,
      publicId: result.public_id,
      fileName: req.file.originalname,
      message: "File uploaded successfully",
    });
  } catch (error) {
    console.error("File upload error details:", {
      message: error.message,
      code: error.code,
      http_code: error.http_code,
      status: error.status,
    });
    res.status(500).json({
      message: "Upload failed",
      error: error.message || "Unknown error occurred",
    });
  }
});

module.exports = router;
