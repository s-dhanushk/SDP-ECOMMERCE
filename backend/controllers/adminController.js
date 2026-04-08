const Order = require("../models/Order");
const Product = require("../models/Product");
const User = require("../models/User");
const asyncHandler = require("../middleware/asyncHandler");
const ErrorResponse = require("../utils/errorResponse");

const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: users,
  });
});

const getPendingSellers = asyncHandler(async (req, res) => {
  const sellers = await User.find({ role: "seller" }).select("-password").sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: sellers,
  });
});

const updateSellerStatus = asyncHandler(async (req, res) => {
  const seller = await User.findById(req.params.id);
  if (!seller || seller.role !== "seller") {
    throw new ErrorResponse("Seller not found", 404);
  }

  seller.sellerStatus = req.body.sellerStatus;
  await seller.save();

  res.status(200).json({
    success: true,
    data: seller,
  });
});

const removeUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    throw new ErrorResponse("User not found", 404);
  }

  await user.deleteOne();

  res.status(200).json({
    success: true,
    message: "User removed successfully",
  });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const [totalUsers, totalSellers, approvedSellers, totalProducts, totalOrders, revenue] =
    await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "seller" }),
      User.countDocuments({ role: "seller", sellerStatus: "approved" }),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: { isPaid: true } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
    ]);

  const categoryBreakdown = await Product.aggregate([
    {
      $group: {
        _id: "$category",
        total: { $sum: 1 },
      },
    },
    { $sort: { total: -1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalUsers,
      totalSellers,
      approvedSellers,
      totalProducts,
      totalOrders,
      totalRevenue: revenue[0]?.total || 0,
      categoryBreakdown,
    },
  });
});

module.exports = {
  getUsers,
  getPendingSellers,
  updateSellerStatus,
  removeUser,
  getAnalytics,
};
