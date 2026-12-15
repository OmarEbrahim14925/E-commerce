const express = require("express");
const { protect } = require("../services/auth services");
const {
  addTocart,
  getCart,
  removeSpecificCartItem,
  updateQuantity,
  clearCart,
  applyCoupon,
} = require("../services/cart services");
const router = express.Router();

router.route("/applyCoupon").patch(protect, applyCoupon);
router
  .route("/")
  .post(protect, addTocart)
  .get(protect, getCart)
  .delete(protect, clearCart);
router
  .route("/:itemId")
  .delete(protect, removeSpecificCartItem)
  .patch(protect, updateQuantity);

module.exports = router;
