const errorHandler = (error, req, res, next) => {
  if (error.name === "ValidationError") {
    const messages = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({ success: false, message: messages.join(", ") });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: "A record with this value already exists" });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ success: false, message: "Invalid ID supplied" });
  }
  return res.status(error.status || 500).json({
    success: false,
    message: error.message || "Internal server error"
  });
};

module.exports = errorHandler;
