const express = require("express");
const router = express.Router();
const { protect } = require("../services/auth services");
const {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
} = require("../services/wishlist services");

router.route("/").get(protect, getWishlist).post(protect, addToWishlist);

router.delete("/:productId", protect, removeFromWishlist);

module.exports = router;
