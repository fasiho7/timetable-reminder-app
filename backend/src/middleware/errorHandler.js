function errorHandler(error, _req, res, _next) {
  console.error(error);

  res.status(error.statusCode || 500).json({
    error: error.code || "internal_error",
    message: error.message || 'Internal server error',
  });
}

module.exports = { errorHandler };
