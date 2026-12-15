const express = require("express");
const { protect } = require("../services/auth services");
const allowedTo = require("../middlewares/allowed to");

const {
  getALLcoupons,
  getOnecoupon,
  addCoupon,
  updatecoupon,
  deletecoupon,
} = require("../services/coupons services");
const {
  getCouponValidator,
  updateCouponValidator,
  createCouponValidator,
  deleteCouponValidator,
} = require("../middlewares/coupon validator");
const router = express.Router();

router
  .route("/")
  .post(protect, allowedTo("admin"), createCouponValidator, addCoupon)
  .get(getALLcoupons);
router
  .route("/:id")
  .get(getCouponValidator, getOnecoupon)
  .patch(protect, allowedTo("admin"), updateCouponValidator, updatecoupon)
  .delete(protect, allowedTo("admin"), deleteCouponValidator, deletecoupon);

module.exports = router;
