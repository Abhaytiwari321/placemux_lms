
class BaseResponse {
  constructor(success, status, message, timestamp = new Date().toISOString()) {
    this.success = success;
    this.status = status;
    this.message = message;
    this.timestamp = timestamp;
  }
}

class SuccessResponse extends BaseResponse {
  constructor(status, message, data = null, count = null, limit = null, page = null) {
    super(true, status, message);
    this.data = data;
    this.error = null;
    this.count = count;
    this.limit = limit;
    this.page = page;
  }

  /**
   * Send the response
   * @param {Object} res - Express response object
   * @returns {Object} JSON response
   */
  send(res) {
    return res.status(this.status).json(this);
  }
}

/**
 * Utility function for success responses
 * Simplifies sending standardized success responses
 * Always sends data as array with count, limit, page fields
 *
 * @param {Object} res - Express response object
 * @param {Number} status - HTTP status code (default: 200)
 * @param {String} message - Success message (default: "Success")
 * @param {*} data - Response data (will be wrapped in array if not already) (default: [])
 * @param {Number} count - Total count for pagination (default: 0)
 * @param {Number} limit - Limit for pagination (default: 0)
 * @param {Number} page - Current page for pagination (default: 0)
 * @returns {Object} JSON response
 *
 * @example
 * // Single item (automatically wrapped in array)
 * sendSuccess(res, 201, "User created", userData, 1, 1, 1);
 *
 * // With pagination
 * sendSuccess(res, 200, "Users fetched", users, 100, 10, 1);
 */
const sendSuccess = (
  res,
  status = 200,
  message = "Success",
  data = null,
  count = null,
  limit = null,
  page = null,
) => {
  return new SuccessResponse(status, message, data, count, limit, page).send(
    res,
  );
};

module.exports = { SuccessResponse, sendSuccess };
