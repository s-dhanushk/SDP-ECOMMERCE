const jwt = require("jsonwebtoken");

const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("./asyncHandler");

const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;

  if (!token) {
    throw new ErrorResponse("Authentication required", 401);
  }

  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw new ErrorResponse("Authenticated user not found", 401);
  }

  req.user = user;
  next();
});

const authorize =
  (...roles) =>
  (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ErrorResponse("You are not authorized to access this resource", 403));
    }

    next();
  };

const requireApprovedSeller = (req, res, next) => {
  if (req.user.role === "admin") {
    next();
    return;
  }

  if (req.user.role !== "seller") {
    return next(new ErrorResponse("Seller access required", 403));
  }

  if (req.user.sellerStatus !== "approved") {
    return next(new ErrorResponse("Seller account is not approved yet", 403));
  }

  next();
};

module.exports = {
  protect,
  authorize,
  requireApprovedSeller,
};
