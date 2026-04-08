const jwt = require("jsonwebtoken");

const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/asyncHandler");

const createToken = (userId) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || "7d",
  });

const userPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone,
  avatar: user.avatar,
  sellerStatus: user.sellerStatus,
  artisanProfile: user.artisanProfile,
});

const sendAuthResponse = (user, statusCode, res) => {
  const token = createToken(user._id);

  res.status(statusCode).json({
    success: true,
    token,
    user: userPayload(user),
  });
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ErrorResponse("An account with this email already exists", 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: "user",
    sellerStatus: "approved",
  });

  sendAuthResponse(user, 201, res);
});

const registerSeller = asyncHandler(async (req, res) => {
  const { name, email, password, phone, artisanProfile } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw new ErrorResponse("An account with this email already exists", 400);
  }

  const user = await User.create({
    name,
    email,
    password,
    phone,
    role: "seller",
    sellerStatus: "pending",
    artisanProfile: {
      displayName: artisanProfile?.displayName || name,
      story: artisanProfile?.story || "",
      location: artisanProfile?.location || "",
      image: artisanProfile?.image || "",
    },
  });

  sendAuthResponse(user, 201, res);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new ErrorResponse("Invalid email or password", 401);
  }

  sendAuthResponse(user, 200, res);
});

const getCurrentUser = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: userPayload(req.user),
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const updates = {
    name: req.body.name ?? req.user.name,
    phone: req.body.phone ?? req.user.phone,
    avatar: req.body.avatar ?? req.user.avatar,
  };

  if (req.user.role === "seller" && req.body.artisanProfile) {
    updates.artisanProfile = {
      ...req.user.artisanProfile?.toObject?.(),
      ...req.body.artisanProfile,
    };
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: userPayload(user),
  });
});

module.exports = {
  registerUser,
  registerSeller,
  login,
  getCurrentUser,
  updateProfile,
};
