// ============================================
// SARA AI — Global Error Handler Middleware
// ============================================

/**
 * Catches unhandled errors and returns a clean JSON response.
 */
function errorHandler(err, req, res, next) {
    console.error('[ErrorHandler]', err.stack || err.message);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal server error';

    res.status(statusCode).json({
        success: false,
        error: message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
}

module.exports = { errorHandler };
