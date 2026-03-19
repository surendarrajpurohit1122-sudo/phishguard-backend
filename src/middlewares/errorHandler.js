const errorHandler = (err, req, res, next) => {
  console.error("Error Handler Caught:", err);
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json({
    success: false,
    error: err.message || 'Internal Server Error',
    code: statusCode,
  });
};

module.exports = { errorHandler };
