const { hasUnsafeMongoKey, sanitizeString, isObjectId } = require("../utils/validation");

const sanitizeDeep = (value) => {
  if (typeof value === "string") return sanitizeString(value);
  if (Array.isArray(value)) return value.map(sanitizeDeep);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, sanitizeDeep(item)]));
  }
  return value;
};

const rejectMongoInjection = (req, res, next) => {
  if (hasUnsafeMongoKey(req.body) || hasUnsafeMongoKey(req.query) || hasUnsafeMongoKey(req.params)) {
    return res.status(400).json({
      success: false,
      message: "Malformed request payload",
    });
  }
  req.body = sanitizeDeep(req.body || {});
  req.query = sanitizeDeep(req.query || {});
  req.params = sanitizeDeep(req.params || {});
  return next();
};

const validateBody = (validator, options = {}) => {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
      return res.status(400).json({
        success: false,
        message: "Request body must be a valid JSON object",
      });
    }

    const { errors, value } = validator(req.body, options.partial);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    req.body = value;
    return next();
  };
};

const validateObjectIdParam = (paramName = "id") => {
  return (req, res, next) => {
    if (!isObjectId(req.params[paramName])) {
      return res.status(400).json({
        success: false,
        message: `Invalid ${paramName}`,
      });
    }
    return next();
  };
};

module.exports = {
  rejectMongoInjection,
  validateBody,
  validateObjectIdParam,
};
