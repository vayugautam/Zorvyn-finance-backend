const { ZodError } = require('zod');

function errorHandler(err, req, res, next) {
  // In development, include err.stack
  const isDev = process.env.NODE_ENV !== 'production';
  const stack = isDev ? err.stack : undefined;

  if (err instanceof ZodError) {
    const formattedErrors = err.errors.map(e => ({
      field: e.path.join('.'),
      message: e.message
    }));
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: formattedErrors,
      ...(isDev && { stack })
    });
  }

  if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
    return res.status(401).json({
      success: false,
      message: 'Authentication failed',
      errors: [],
      ...(isDev && { stack })
    });
  }

  if (err.status) {
    return res.status(err.status).json({
      success: false,
      message: err.message || 'Error occurred',
      errors: [],
      ...(isDev && { stack })
    });
  }

  console.error('Unhandled Server Error:', err);
  
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    errors: [],
    ...(isDev && { stack })
  });
}

module.exports = errorHandler;
