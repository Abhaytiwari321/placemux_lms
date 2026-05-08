const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");

// Silence the punycode deprecation warning (Node.js 21+)
// process.on('warning', (warning) => {
//   if (warning.name === 'DeprecationWarning' && warning.message.includes('punycode')) {
//     return;
//   }
//   console.warn(warning);
// });

require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [process.env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:3000'].filter(Boolean);
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    if (allowedOrigins.indexOf(origin) !== -1 || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Connect to MongoDB
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("MongoDB connected successfully"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Basic root route
app.get("/", (req, res) => {
  res.send(
    "Welcome to the LMS Backend API! The server is running successfully.",
  );
});

// Basic route to check health
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "LMS Backend is running" });
});

// Import middleware
const auth = require("./middleware/auth");
const { errorHandler } = require("./utils/errorHandler");

// Import routes
const assignmentRoutes = require("./routes/assignmentRoutes");
const userRoutes = require("./routes/userRoutes");
const lectureRoutes = require("./routes/lectureRoutes");
const resourceRoutes = require("./routes/resourceRoutes");
const submissionRoutes = require("./routes/submissionRoutes");
const uploadRoutes = require("./routes/uploadRoutes");
const batchRoutes = require("./routes/batchRoutes");
const courseRoutes = require("./routes/courseRoutes");
const groupTaskRoutes = require("./routes/groupTaskRoutes");

// Public Routes
app.use("/api/users", userRoutes); // login is inside here, we'll handle it in the router

// Protected Routes
app.use("/api/assignments", auth, assignmentRoutes);
app.use("/api/lectures", auth, lectureRoutes);
app.use("/api/resources", auth, resourceRoutes);
app.use("/api/submissions", auth, submissionRoutes);
app.use("/api/upload", auth, uploadRoutes);
app.use("/api/batches", auth, batchRoutes);
app.use("/api/courses", auth, courseRoutes);
app.use("/api/group-tasks", auth, groupTaskRoutes);

// Error handling middleware
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
