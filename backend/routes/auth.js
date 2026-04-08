const express = require("express");

const {
  registerUser,
  registerSeller,
  login,
  getCurrentUser,
  updateProfile,
} = require("../controllers/authController");
const { protect } = require("../middleware/auth");
const validate = require("../middleware/validate");
const {
  registerUserSchema,
  registerSellerSchema,
  loginSchema,
  updateProfileSchema,
} = require("../validators/authValidators");

const router = express.Router();

router.post("/register", validate(registerUserSchema), registerUser);
router.post("/register-seller", validate(registerSellerSchema), registerSeller);
router.post("/login", validate(loginSchema), login);
router.get("/me", protect, getCurrentUser);
router.put("/profile", protect, validate(updateProfileSchema), updateProfile);

module.exports = router;
