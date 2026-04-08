const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");
const ErrorResponse = require("../utils/errorResponse");

const getOrderStatusFromItems = (items) => {
  const uniqueStatuses = [...new Set(items.map((item) => item.sellerOrderStatus))];

  if (uniqueStatuses.every((status) => status === "Delivered")) {
    return "Completed";
  }

  if (uniqueStatuses.some((status) => status === "Shipped")) {
    return "Partially Shipped";
  }

  if (uniqueStatuses.some((status) => status === "Processing")) {
    return "Processing";
  }

  return "Paid";
};

const createOrder = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id }).populate({
    path: "items.product",
    populate: { path: "seller", select: "name artisanProfile" },
  });

  if (!cart || cart.items.length === 0) {
    throw new ErrorResponse("Your cart is empty", 400);
  }

  let itemsPrice = 0;
  const orderItems = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product._id).populate("seller", "name artisanProfile");

    if (!product || !product.isActive) {
      throw new ErrorResponse(`Product ${item.snapshot.name} is unavailable`, 400);
    }

    if (item.quantity > product.stockQuantity) {
      throw new ErrorResponse(`Insufficient stock for ${product.name}`, 400);
    }

    product.stockQuantity -= item.quantity;
    await product.save();

    itemsPrice += product.price * item.quantity;
    orderItems.push({
      product: product._id,
      seller: product.seller._id,
      name: product.name,
      image: product.images?.[0] || "",
      price: product.price,
      quantity: item.quantity,
    });
  }

  const shippingPrice = itemsPrice > 5000 ? 0 : 199;
  const taxPrice = Number((itemsPrice * 0.08).toFixed(2));
  const totalPrice = Number((itemsPrice + shippingPrice + taxPrice).toFixed(2));

  const order = await Order.create({
    user: req.user._id,
    orderItems,
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod,
    itemsPrice,
    shippingPrice,
    taxPrice,
    totalPrice,
    isPaid: req.body.paymentMethod === "dummy",
    paidAt: req.body.paymentMethod === "dummy" ? new Date() : undefined,
    status: req.body.paymentMethod === "dummy" ? "Paid" : "Pending",
    paymentResult:
      req.body.paymentMethod === "dummy"
        ? {
            id: `dummy_${Date.now()}`,
            status: "succeeded",
            email: req.user.email,
          }
        : undefined,
  });

  cart.items = [];
  await cart.save();

  res.status(201).json({
    success: true,
    data: order,
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("user", "name email")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: orders,
  });
});

const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate("orderItems.product", "name images")
    .populate("orderItems.seller", "name artisanProfile");

  if (!order) {
    throw new ErrorResponse("Order not found", 404);
  }

  const ownsOrder = order.user._id.toString() === req.user._id.toString();
  const hasSellerItems = order.orderItems.some(
    (item) => item.seller._id.toString() === req.user._id.toString(),
  );

  if (!ownsOrder && req.user.role !== "admin" && !hasSellerItems) {
    throw new ErrorResponse("You are not authorized to view this order", 403);
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

const markOrderPaid = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ErrorResponse("Order not found", 404);
  }

  if (order.user.toString() !== req.user._id.toString() && req.user.role !== "admin") {
    throw new ErrorResponse("You are not authorized to update this order", 403);
  }

  order.isPaid = true;
  order.paidAt = new Date();
  order.status = "Paid";
  order.paymentResult = {
    id: req.body.id || `manual_${Date.now()}`,
    status: req.body.status,
    email: req.body.email || req.user.email,
  };
  await order.save();

  res.status(200).json({
    success: true,
    data: order,
  });
});

const getSellerOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ "orderItems.seller": req.user._id })
    .populate("user", "name email")
    .populate("orderItems.product", "name images")
    .sort({ createdAt: -1 });

  const mappedOrders = orders.map((order) => ({
    ...order.toObject(),
    orderItems: order.orderItems.filter((item) => item.seller.toString() === req.user._id.toString()),
  }));

  res.status(200).json({
    success: true,
    data: mappedOrders,
  });
});

const updateSellerOrderItemStatus = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    throw new ErrorResponse("Order not found", 404);
  }

  const item = order.orderItems.find(
    (entry) => entry.product.toString() === req.params.productId && entry.seller.toString() === req.user._id.toString(),
  );

  if (!item) {
    throw new ErrorResponse("Order item not found for this seller", 404);
  }

  item.sellerOrderStatus = req.body.sellerOrderStatus;

  if (order.isPaid) {
    order.status = getOrderStatusFromItems(order.orderItems);
  }

  await order.save();

  res.status(200).json({
    success: true,
    data: order,
  });
});

const getAllOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email role")
    .populate("orderItems.seller", "name artisanProfile")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: orders,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  markOrderPaid,
  getSellerOrders,
  updateSellerOrderItemStatus,
  getAllOrders,
};
