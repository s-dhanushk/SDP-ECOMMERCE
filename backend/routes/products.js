const express = require("express");

const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  toggleWishlist,
  getWishlist,
  addReview,
  getSellerProducts,
} = require("../controllers/productController");
const { protect, authorize, requireApprovedSeller } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { productSchema, wishlistSchema, reviewSchema } = require("../validators/productValidators");

const router = express.Router();

router.get("/", getProducts);
router.get("/mine", protect, authorize("seller", "admin"), getSellerProducts);
router.get("/wishlist", protect, authorize("user"), getWishlist);
router.post("/wishlist", protect, authorize("user"), validate(wishlistSchema), toggleWishlist);
router.get("/:id", getProductById);
router.post("/:id/reviews", protect, authorize("user"), validate(reviewSchema), addReview);
router.post("/", protect, authorize("seller", "admin"), requireApprovedSeller, validate(productSchema), createProduct);
router.put("/:id", protect, authorize("seller", "admin"), validate(productSchema), updateProduct);
router.delete("/:id", protect, authorize("seller", "admin"), deleteProduct);

module.exports = router;
