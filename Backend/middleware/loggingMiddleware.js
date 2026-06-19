const morgan = require('morgan');
const logger = require('./logger');

morgan.format('custom', function (tokens, req, res) {
  return `${tokens.method(req,res)} ${tokens.url(req,res)} ${tokens.status(req,res)} ${tokens['response-time'](req,res)}ms`;
});

const morganMiddleware = morgan('custom', { stream: logger.stream });

module.exports = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    if (res.statusCode >= 500) {
      logger.error(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    } else if (res.statusCode >= 400) {
      logger.warn(`${req.method} ${req.originalUrl} ${res.statusCode} ${duration}ms`);
    }
  });
  morganMiddleware(req, res, next);
};
