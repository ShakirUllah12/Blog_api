/**
 * Centralized error handler middleware.
 * Formats errors into a consistent JSON response structure.
 */
const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log to console for development
  if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
    console.error(err);
  }

  // Mongoose bad ObjectId (CastError)
  if (err.name === 'CastError') {
    error = { message: 'Resource not found', statusCode: 400 };
  }

  // Mongoose duplicate key error (code 11000)
  if (err.code === 11000) {
    error = { message: 'Duplicate field value entered', statusCode: 400 };
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message).join(', ');
    error = { message, statusCode: 400 };
  }

  // JWT invalid token error
  if (err.name === 'JsonWebTokenError') {
    error = { message: 'Not authorized, invalid token', statusCode: 401 };
  }

  // JWT expired token error
  if (err.name === 'TokenExpiredError') {
    error = { message: 'Not authorized, token has expired', statusCode: 401 };
  }

  const statusCode = error.statusCode || 500;
  const message = statusCode === 500 ? 'Server Error' : (error.message || 'Server Error');

  res.status(statusCode).json({
    success: false,
    message,
  });
};

module.exports = errorHandler;
