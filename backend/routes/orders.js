const express = require("express");

const {
  createOrder,
  getMyOrders,
  getOrderById,
  markOrderPaid,
  getSellerOrders,
  updateSellerOrderItemStatus,
  getAllOrders,
} = require("../controllers/orderController");
const { protect, authorize, requireApprovedSeller } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { createOrderSchema, paymentSchema, sellerStatusSchema } = require("../validators/orderValidators");

const router = express.Router();

router.use(protect);

router.get("/my", authorize("user"), getMyOrders);
router.post("/", authorize("user"), validate(createOrderSchema), createOrder);
router.put("/:id/pay", authorize("user", "admin"), validate(paymentSchema), markOrderPaid);
router.get("/seller", authorize("seller", "admin"), requireApprovedSeller, getSellerOrders);
router.put(
  "/:id/items/:productId/status",
  authorize("seller"),
  requireApprovedSeller,
  validate(sellerStatusSchema),
  updateSellerOrderItemStatus,
);
router.get("/admin", authorize("admin"), getAllOrders);
router.get("/:id", getOrderById);

module.exports = router;
