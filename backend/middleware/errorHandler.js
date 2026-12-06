import { ValidationError, DatabaseError } from 'sequelize';

// Custom error class for API errors
export class APIError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

// Main error handling middleware
const errorHandler = (err, req, res, next) => {
  err.statusCode = err.statusCode || 500;
  err.status = err.status || 'error';

  // Development error response
  if (process.env.NODE_ENV === 'development') {
    return res.status(err.statusCode).json({
      status: err.status,
      error: err,
      message: err.message,
      stack: err.stack
    });
  }

  // Production error handling
  if (err instanceof ValidationError) {
    // Sequelize validation error
    return res.status(400).json({
      status: 'fail',
      message: 'Validation error',
      errors: err.errors.map(e => ({
        field: e.path,
        message: e.message
      }))
    });
  }

  if (err instanceof DatabaseError) {
    // Database error
    console.error('Database Error:', err);
    return res.status(500).json({
      status: 'error',
      message: 'Database operation failed'
    });
  }

  if (err.name === 'JsonWebTokenError') {
    // JWT validation error
    return res.status(401).json({
      status: 'fail',
      message: 'Invalid token. Please log in again'
    });
  }

  if (err.name === 'TokenExpiredError') {
    // JWT expiration error
    return res.status(401).json({
      status: 'fail',
      message: 'Your token has expired. Please log in again'
    });
  }

  // Handle multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      status: 'fail',
      message: 'File too large'
    });
  }

  if (err.code === 'LIMIT_UNEXPECTED_FILE') {
    return res.status(400).json({
      status: 'fail',
      message: 'Unexpected file upload'
    });
  }

  // Default error
  return res.status(500).json({
    status: 'error',
    message: 'Something went wrong'
  });
};

export default errorHandler;