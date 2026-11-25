const errorMiddleware = (err, req, res, next) => {
  const statusCode = Number.isInteger(err.statusCode) ? err.statusCode : 500;
  const response = {
    success: false,
    message: err.message || 'Internal Server Error',
    errors: Array.isArray(err.errors) ? err.errors : [],
  };

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
