// backend/middleware/errorHandler.js
// Central error handler to keep controllers light and consistent.

export default function errorHandler(err, req, res, next) {
  // eslint-disable-next-line no-console
  console.error('Error:', err);

  const status = err.status || 500;
  const message = err.message || 'Internal Server Error';

  // Optionally hide stack in production
  const response = {
    error: message
  };

  if (process.env.NODE_ENV !== 'production' && err.stack) {
    response.stack = err.stack;
  }

  res.status(status).json(response);
}
