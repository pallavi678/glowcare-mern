const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies?.accessToken) {
    token = req.cookies.accessToken;
  }

  if (!token) {
    return ApiResponse(res, 401, 'Not authorized, no token provided');
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      return ApiResponse(res, 401, 'User not found');
    }

    if (!user.isActive) {
      return ApiResponse(res, 401, 'Account has been deactivated');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return ApiResponse(res, 401, 'Token expired, please refresh');
    }
    return ApiResponse(res, 401, 'Not authorized, invalid token');
  }
});

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return ApiResponse(res, 401, 'Not authorized');
    }

    if (!roles.includes(req.user.role)) {
      return ApiResponse(res, 403, 'Access denied. Insufficient permissions.');
    }

    next();
  };
};

module.exports = { protect, authorize };
