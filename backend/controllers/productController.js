const Product = require("../models/Product");
const Review = require("../models/Review");
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");
const asyncHandler = require("../middleware/asyncHandler");

const enrichProduct = async (productId) => {
  const product = await Product.findById(productId).populate(
    "seller",
    "name artisanProfile sellerStatus avatar",
  );

  if (!product) {
    throw new ErrorResponse("Product not found", 404);
  }

  const reviews = await Review.find({ product: productId })
    .populate("user", "name avatar")
    .sort({ createdAt: -1 });

  return { product, reviews };
};

const buildProductQuery = (query, user) => {
  const filters = {};

  if (!user || user.role === "user") {
    filters.isActive = true;
  }

  if (query.search) {
    filters.$or = [
      { name: { $regex: query.search, $options: "i" } },
      { description: { $regex: query.search, $options: "i" } },
      { tags: { $in: [new RegExp(query.search, "i")] } },
    ];
  }

  if (query.category) {
    filters.category = query.category;
  }

  if (query.seller) {
    filters.seller = query.seller;
  }

  if (query.featured) {
    filters.featured = query.featured === "true";
  }

  if (query.minPrice || query.maxPrice) {
    filters.price = {};
    if (query.minPrice) {
      filters.price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice) {
      filters.price.$lte = Number(query.maxPrice);
    }
  }

  if (query.rating) {
    filters.averageRating = { $gte: Number(query.rating) };
  }

  return filters;
};

const getProducts = asyncHandler(async (req, res) => {
  const page = Number(req.query.page || 1);
  const limit = Number(req.query.limit || 9);
  const filters = buildProductQuery(req.query, req.user);

  const [products, total] = await Promise.all([
    Product.find(filters)
      .populate("seller", "name artisanProfile sellerStatus avatar")
      .sort({ featured: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    Product.countDocuments(filters),
  ]);

  res.status(200).json({
    success: true,
    data: products,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const payload = await enrichProduct(req.params.id);

  res.status(200).json({
    success: true,
    data: payload.product,
    reviews: payload.reviews,
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const ownerId = req.user.role === "admin" && req.body.seller ? req.body.seller : req.user._id;

  const seller = await User.findById(ownerId);
  if (!seller || seller.role !== "seller") {
    throw new ErrorResponse("A valid seller is required", 400);
  }

  if (seller.sellerStatus !== "approved" && req.user.role !== "admin") {
    throw new ErrorResponse("Your seller account must be approved before listing products", 403);
  }

  const product = await Product.create({
    ...req.body,
    seller: ownerId,
  });

  res.status(201).json({
    success: true,
    data: product,
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ErrorResponse("Product not found", 404);
  }

  if (req.user.role === "seller" && product.seller.toString() !== req.user._id.toString()) {
    throw new ErrorResponse("You can only manage your own products", 403);
  }

  const updatedProduct = await Product.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  }).populate("seller", "name artisanProfile sellerStatus avatar");

  res.status(200).json({
    success: true,
    data: updatedProduct,
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ErrorResponse("Product not found", 404);
  }

  if (req.user.role === "seller" && product.seller.toString() !== req.user._id.toString()) {
    throw new ErrorResponse("You can only delete your own products", 403);
  }

  await product.deleteOne();

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});

const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product) {
    throw new ErrorResponse("Product not found", 404);
  }

  const user = await User.findById(req.user._id);
  const isPresent = user.wishlist.some((id) => id.toString() === productId);

  user.wishlist = isPresent
    ? user.wishlist.filter((id) => id.toString() !== productId)
    : [...user.wishlist, productId];

  await user.save();

  const wishlist = await User.findById(req.user._id).populate({
    path: "wishlist",
    populate: { path: "seller", select: "name artisanProfile" },
  });

  res.status(200).json({
    success: true,
    data: wishlist.wishlist,
  });
});

const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: "wishlist",
    populate: { path: "seller", select: "name artisanProfile" },
  });

  res.status(200).json({
    success: true,
    data: user.wishlist,
  });
});

const addReview = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new ErrorResponse("Product not found", 404);
  }

  const existingReview = await Review.findOne({
    product: req.params.id,
    user: req.user._id,
  });

  if (existingReview) {
    existingReview.rating = req.body.rating;
    existingReview.title = req.body.title || "";
    existingReview.comment = req.body.comment;
    await existingReview.save();
  } else {
    await Review.create({
      product: req.params.id,
      user: req.user._id,
      rating: req.body.rating,
      title: req.body.title || "",
      comment: req.body.comment,
    });
  }

  const reviews = await Review.find({ product: req.params.id });
  const averageRating =
    reviews.reduce((total, review) => total + review.rating, 0) / (reviews.length || 1);

  product.averageRating = Number(averageRating.toFixed(1));
  product.numReviews = reviews.length;
  await product.save();

  res.status(201).json({
    success: true,
    message: "Review saved successfully",
  });
});

const getSellerProducts = asyncHandler(async (req, res) => {
  const products = await Product.find({ seller: req.user._id })
    .populate("seller", "name artisanProfile")
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    data: products,
  });
});

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleWishlist,
  getWishlist,
  addReview,
  getSellerProducts,
};
