const express = require("express");

const {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
} = require("../controllers/cartController");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { addToCartSchema, updateCartSchema } = require("../validators/cartValidators");

const router = express.Router();

router.use(protect, authorize("user"));

router.get("/", getCart);
router.post("/", validate(addToCartSchema), addToCart);
router.put("/:productId", validate(updateCartSchema), updateCartItem);
router.delete("/:productId", removeCartItem);
router.delete("/", clearCart);

module.exports = router;
