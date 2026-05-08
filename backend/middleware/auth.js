const jwt = require('jsonwebtoken');
const { sendError } = require('../utils/errorHandler');
const { CLIENT_ERROR } = require('../utils/responseCode');

const auth = (req, res, next) => {
  // Get token from header
  const token = req.header('Authorization')?.replace('Bearer ', '');

  // Check if no token
  if (!token) {
    return sendError(res, CLIENT_ERROR.UNAUTHORIZED.status, 'No token, authorization denied', CLIENT_ERROR.UNAUTHORIZED.code);
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret');
    req.user = decoded;
    next();
  } catch (err) {
    return sendError(res, CLIENT_ERROR.UNAUTHORIZED.status, 'Token is not valid', CLIENT_ERROR.INVALID_TOKEN.code);
  }
};

module.exports = auth;
