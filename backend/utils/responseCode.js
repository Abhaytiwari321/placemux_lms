const SUCCESS = {
  OK: { status: 200, code: "SUCCESS" },
  CREATED: { status: 201, code: "RESOURCE_CREATED" },
  ACCEPTED: { status: 202, code: "ACCEPTED" },
  NO_CONTENT: { status: 204, code: "NO_CONTENT" },
};

const CLIENT_ERROR = {
  // 400 - Bad Request
  BAD_REQUEST: { status: 400, code: "BAD_REQUEST" },
  VALIDATION_ERROR: { status: 400, code: "VALIDATION_ERROR" },
  INVALID_INPUT: { status: 400, code: "INVALID_INPUT" },
  MISSING_FIELDS: { status: 400, code: "MISSING_FIELDS" },
  INVALID_CREDENTIALS: { status: 400, code: "INVALID_CREDENTIALS" },

  // 401 - Unauthorized
  UNAUTHORIZED: { status: 401, code: "UNAUTHORIZED" },
  INVALID_TOKEN: { status: 401, code: "INVALID_TOKEN" },
  TOKEN_EXPIRED: { status: 401, code: "TOKEN_EXPIRED" },

  // 403 - Forbidden
  FORBIDDEN: { status: 403, code: "FORBIDDEN" },

  // 404 - Not Found
  NOT_FOUND: { status: 404, code: "NOT_FOUND" },

  // 409 - Conflict
  CONFLICT: { status: 409, code: "CONFLICT" },
  DUPLICATE_ENTRY: { status: 409, code: "DUPLICATE_ENTRY" },

  // 429 - Too Many Requests
  RATE_LIMIT_EXCEEDED: { status: 429, code: "RATE_LIMIT_EXCEEDED" },
};

module.exports = { SUCCESS, CLIENT_ERROR };
