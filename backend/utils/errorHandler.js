class BaseResponse {
  constructor(success, status, message, timestamp = new Date().toISOString()) {
    this.success = success;
    this.status = status;
    this.message = message;
    this.timestamp = timestamp;
  }
}


class ErrorResponse extends BaseResponse {
  constructor(
    status = 500,
    message = "Internal Server Error",
    errorCode = "INTERNAL_SERVER_ERROR",
    errorDetails = "An unexpected error occurred while processing the request.",
  ) {
    super(false, status, message);
    this.data = null;
    this.count = 0;
    this.limit = 0;
    this.page = 0;
    this.error = {
      code: errorCode,
      details: errorDetails,
    };
  }

  /**
   * Send the error response
   * @param {Object} res - Express response object
   * @returns {Object} JSON response
   */
  send(res) {
    return res.status(this.status).send(this);
  }
}

/**
 * Utility function for error responses
 * Simplifies sending standardized error responses
 *
 * @param {Object} res - Express response object
 * @param {Number} status - HTTP status code (default: 500)
 * @param {String} message - Error message (default: "Internal Server Error")
 * @param {String} errorCode - Machine-readable error code (default: "INTERNAL_SERVER_ERROR")
 * @param {String} errorDetails - Detailed error description (default: "An unexpected error occurred")
 * @returns {Object} JSON response
 *
 * @example
 * // Basic usage
 * sendError(res, 404, "Not Found", "USER_NOT_FOUND", "User with ID 123 not found");
 *
 * // Validation error
 * sendError(res, 400, "Validation Error", "VALIDATION_ERROR", "Email field is required");
 */
const sendError = (
  res,
  status = 500,
  message = "Internal Server Error",
  errorCode = "INTERNAL_SERVER_ERROR",
  errorDetails = "An unexpected error occurred",
) => {
  return new ErrorResponse(status, message, errorCode, errorDetails).send(res);
};

/**
 * Error Handler Middleware
 * Catches and handles all errors in the Express application
 * Should be used as the last middleware
 *
 * @param {Error} err - The error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 *
 * @example
 * // In server.js, after all other middleware and routes:
 * app.use(errorHandler);
 */
const errorHandler = (err, req, res, next) => {
  // Extract error details
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  const errorCode = err.errorCode || "INTERNAL_SERVER_ERROR";
  const errorDetails =
    err.errorDetails ||
    "An unexpected error occurred while processing the request.";

  console.error("Error:", {
    status,
    message,
    errorCode,
    errorDetails,
    stack: err.stack,
  });

  // Send error response using ErrorResponse class for consistency
  return new ErrorResponse(status, message, errorCode, errorDetails).send(res);
};

module.exports = { ErrorResponse, errorHandler, sendError };
