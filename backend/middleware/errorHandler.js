// backend/middleware/errorHandler.js
const errorHandler = (err, req, res, next) => {
  console.error('Error Stack:', err.stack);
  
  // Database connection errors
  if (err.code === 'ER_ACCESS_DENIED_ERROR') {
    return res.status(500).json({
      error: 'Database connection failed',
      message: 'Please check database credentials'
    });
  }
  
  // Database query errors
  if (err.code && err.code.startsWith('ER_')) {
    return res.status(400).json({
      error: 'Database query error',
      message: 'Invalid data provided'
    });
  }
  
  // JSON parsing errors
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Invalid JSON',
      message: 'Please check request body format'
    });
  }
  
  // Default server error
  res.status(err.status || 500).json({
    error: err.message || 'Internal Server Error',
    message: 'Something went wrong on the server'
  });
};

module.exports = errorHandler;