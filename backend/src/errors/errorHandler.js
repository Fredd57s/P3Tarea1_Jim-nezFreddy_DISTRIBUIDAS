const logger = require('../logs/logger');

const errorHandler = (err, req, res, next) => {
    const status = err.status || 500;
    const errorType = err.error || 'ERROR_INTERNO_SERVIDOR';
    const message = err.message || 'Ha ocurrido un error inesperado en el servidor.';

    logger.error(errorType, { user: req.user?.id || 'anon', path: req.originalUrl, detail: message });

    res.status(status).json({
        timestamp: new Date().toISOString(),
        status: status,
        error: errorType,
        message: message,
        path: req.originalUrl
    });
};

module.exports = errorHandler;