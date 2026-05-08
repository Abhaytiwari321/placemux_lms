const s3Client = require("../utils/s3Config");
const { Upload } = require("@aws-sdk/lib-storage");
const { PutObjectCommand } = require("@aws-sdk/client-s3");
const { sendSuccess } = require('../utils/successHandler');
const { sendError } = require('../utils/errorHandler');
const { SUCCESS, CLIENT_ERROR } = require('../utils/responseCode');

// Upload file to Cloudflare R2
const uploadToR2 = async (fileBuffer, fileName, folder, mimeType) => {
  const key = `${folder}/${Date.now()}-${fileName}`;
  
  const parallelUploads3 = new Upload({
    client: s3Client,
    params: {
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: mimeType || "application/octet-stream",
    },
    queueSize: 4,
    partSize: 1024 * 1024 * 5, // 5MB
    leavePartsOnError: false,
  });

  const result = await parallelUploads3.done();
  
  // Construct the public URL
  // If R2_PUBLIC_URL is provided, use it, otherwise use the endpoint/bucket structure
  const baseUrl = process.env.R2_PUBLIC_URL || `${process.env.R2_ENDPOINT}/${process.env.R2_BUCKET_NAME}`;
  const url = `${baseUrl}/${key}`;

  return {
    url,
    key: result.Key,
    bucket: result.Bucket,
  };
};

const uploadVideo = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "No file uploaded", "NO_FILE");
    }
    if (req.file.size === 0) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "File cannot be empty (0 KB)", "EMPTY_FILE");
    }

    const videoMimes = [
      "video/mp4",
      "video/quicktime",
      "video/x-msvideo",
      "video/x-matroska",
    ];
    if (!videoMimes.includes(req.file.mimetype)) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "Only video files are allowed", "INVALID_FILE_TYPE");
    }

    const result = await uploadToR2(
      req.file.buffer,
      req.file.originalname,
      "videos",
      req.file.mimetype
    );

    return sendSuccess(res, SUCCESS.OK.status, "Video uploaded successfully", {
      url: result.url,
      key: result.key,
    });
  } catch (error) {
    console.error("Video upload error:", error);
    return sendError(res, 500, "Upload failed", "UPLOAD_ERROR", error.message);
  }
};

const testR2Connection = async (req, res) => {
  try {
    const testKey = `test-${Date.now()}.txt`;
    console.log("Testing R2 connection with:", {
      endpoint: process.env.R2_ENDPOINT,
      bucket: process.env.R2_BUCKET_NAME,
      accessKey: process.env.R2_ACCESS_KEY_ID ? 'Present' : 'Missing'
    });

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: testKey,
      Body: "Connection Test",
    });

    await s3Client.send(command);

    return sendSuccess(res, SUCCESS.OK.status, "Cloudflare R2 is connected and working", {
      bucket: process.env.R2_BUCKET_NAME,
      endpoint: process.env.R2_ENDPOINT,
    });
  } catch (error) {
    console.error("R2 test error:", error);
    return sendError(res, 500, "Cloudflare R2 connection failed", "R2_CONNECTION_FAILED", error.message);
  }
};

const uploadLectureResource = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "No file uploaded", "NO_FILE");
    }
    if (req.file.size === 0) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "File cannot be empty (0 KB)", "EMPTY_FILE");
    }

    const result = await uploadToR2(
      req.file.buffer,
      req.file.originalname,
      "lecture-resources",
      req.file.mimetype
    );

    return sendSuccess(res, SUCCESS.OK.status, "Resource uploaded successfully to R2", {
      url: result.url,
      key: result.key,
      fileName: req.file.originalname,
    });
  } catch (error) {
    console.error("Resource upload error:", error);
    return sendError(res, 500, "Upload failed", "UPLOAD_ERROR", error.message);
  }
};

const uploadAssignment = async (req, res) => {
  try {
    if (!req.file) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "No file uploaded", "NO_FILE");
    }
    if (req.file.size === 0) {
      return sendError(res, CLIENT_ERROR.BAD_REQUEST.status, "File cannot be empty (0 KB)", "EMPTY_FILE");
    }

    const result = await uploadToR2(
      req.file.buffer,
      req.file.originalname,
      "assignments",
      req.file.mimetype
    );

    return sendSuccess(res, SUCCESS.OK.status, "File uploaded successfully to R2", {
      url: result.url,
      key: result.key,
      fileName: req.file.originalname,
    });
  } catch (error) {
    console.error("File upload error:", error);
    return sendError(res, 500, "Upload failed", "UPLOAD_ERROR", error.message);
  }
};

module.exports = {
  uploadVideo,
  testR2Connection,
  uploadLectureResource,
  uploadAssignment
};
