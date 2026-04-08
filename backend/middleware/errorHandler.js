const ErrorResponse = require("../utils/errorResponse");

const errorHandler = (err, req, res, next) => {
  let error = err;

  if (!(error instanceof ErrorResponse)) {
    if (err.name === "CastError") {
      error = new ErrorResponse("Resource not found", 404);
    } else if (err.code === 11000) {
      error = new ErrorResponse("A record with this value already exists", 400);
    } else if (err.name === "ValidationError") {
      error = new ErrorResponse(
        Object.values(err.errors)
          .map((value) => value.message)
          .join(", "),
        400,
      );
    } else if (err.name === "JsonWebTokenError") {
      error = new ErrorResponse("Invalid token", 401);
    } else if (err.name === "TokenExpiredError") {
      error = new ErrorResponse("Token expired", 401);
    } else {
      error = new ErrorResponse(err.message || "Internal server error", err.statusCode || 500);
    }
  }

  res.status(error.statusCode).json({
    success: false,
    message: error.message,
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};

module.exports = errorHandler;
