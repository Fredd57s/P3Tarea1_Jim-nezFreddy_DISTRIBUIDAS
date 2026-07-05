const { createLogger, format, transports } = require('winston');
const { combine, timestamp, printf } = format;

const customFormat = printf(({ level, message, timestamp, ...metadata }) => {
    let msg = `${timestamp} ${level.toUpperCase()} ${message}`;
    if (Object.keys(metadata).length > 0) {
        const metaString = Object.entries(metadata)
            .map(([key, value]) => `${key}=${value}`)
            .join(' ');
        msg += ` ${metaString}`;
    }
    return msg;
});

const logger = createLogger({
    level: 'info',
    format: combine(
        timestamp({ format: () => new Date().toISOString() }),
        customFormat
    ),
    transports: [
        new transports.Console(),
        new transports.File({ filename: 'src/logs/app.log' })
    ]
});

module.exports = logger;