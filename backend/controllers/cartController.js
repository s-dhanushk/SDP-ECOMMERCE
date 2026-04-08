const Cart = require("../models/Cart");
const Product = require("../models/Product");
const asyncHandler = require("../middleware/asyncHandler");
const ErrorResponse = require("../utils/errorResponse");

const buildSnapshot = (product) => ({
  name: product.name,
  price: product.price,
  image: product.images?.[0] || "",
  sellerName: product.seller?.artisanProfile?.displayName || product.seller?.name || "",
});

const hydrateCart = async (userId) =>
  Cart.findOne({ user: userId }).populate({
    path: "items.product",
    populate: { path: "seller", select: "name artisanProfile" },
  });

const getCart = asyncHandler(async (req, res) => {
  const cart = await hydrateCart(req.user._id);

  res.status(200).json({
    success: true,
    data: cart || { user: req.user._id, items: [] },
  });
});

const addToCart = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId).populate("seller", "name artisanProfile");
  if (!product || !product.isActive) {
    throw new ErrorResponse("Product not found", 404);
  }

  if (quantity > product.stockQuantity) {
    throw new ErrorResponse("Requested quantity is not available in stock", 400);
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  const existingItem = cart.items.find((item) => item.product.toString() === productId);
  if (existingItem) {
    existingItem.quantity = quantity;
    existingItem.snapshot = buildSnapshot(product);
  } else {
    cart.items.push({
      product: product._id,
      quantity,
      snapshot: buildSnapshot(product),
    });
  }

  await cart.save();

  res.status(200).json({
    success: true,
    data: await hydrateCart(req.user._id),
  });
});

const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ErrorResponse("Cart not found", 404);
  }

  const item = cart.items.find((entry) => entry.product.toString() === req.params.productId);
  if (!item) {
    throw new ErrorResponse("Cart item not found", 404);
  }

  if (req.body.quantity === 0) {
    cart.items = cart.items.filter((entry) => entry.product.toString() !== req.params.productId);
  } else {
    const product = await Product.findById(req.params.productId).populate("seller", "name artisanProfile");
    if (!product) {
      throw new ErrorResponse("Product not found", 404);
    }

    if (req.body.quantity > product.stockQuantity) {
      throw new ErrorResponse("Requested quantity is not available in stock", 400);
    }

    item.quantity = req.body.quantity;
    item.snapshot = buildSnapshot(product);
  }

  await cart.save();

  res.status(200).json({
    success: true,
    data: await hydrateCart(req.user._id),
  });
});

const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    throw new ErrorResponse("Cart not found", 404);
  }

  cart.items = cart.items.filter((entry) => entry.product.toString() !== req.params.productId);
  await cart.save();

  res.status(200).json({
    success: true,
    data: await hydrateCart(req.user._id),
  });
});

const clearCart = asyncHandler(async (req, res) => {
  await Cart.findOneAndUpdate({ user: req.user._id }, { items: [] }, { new: true, upsert: true });

  res.status(200).json({
    success: true,
    message: "Cart cleared",
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
