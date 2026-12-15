const express = require("express");
const router = express.Router();
const { protect } = require("../services/auth services");
const {
  createCashOrder,
  checkoutSession,
} = require("../services/order sevices");

router.post("/checkout-session", protect, checkoutSession);
router.route("/").post(protect, createCashOrder);

module.exports = router;
