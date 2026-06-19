const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access is restricted to [${roles.join(", ")}] users.`,
      });
    }
    next();
  };
};

module.exports = {
  authorize,
};
