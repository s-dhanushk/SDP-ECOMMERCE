const express = require("express");

const {
  getUsers,
  getPendingSellers,
  updateSellerStatus,
  removeUser,
  getAnalytics,
} = require("../controllers/adminController");
const { getAllOrders } = require("../controllers/orderController");
const { protect, authorize } = require("../middleware/auth");
const validate = require("../middleware/validate");
const { sellerDecisionSchema } = require("../validators/adminValidators");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/users", getUsers);
router.delete("/users/:id", removeUser);
router.get("/sellers", getPendingSellers);
router.put("/sellers/:id/status", validate(sellerDecisionSchema), updateSellerStatus);
router.get("/orders", getAllOrders);
router.get("/analytics", getAnalytics);

module.exports = router;
