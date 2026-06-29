const ApiResponse = require('../utils/apiResponse');

const notFound = (req, res, next) => {
  return ApiResponse(res, 404, `Route not found: ${req.originalUrl}`);
};

module.exports = notFound;
