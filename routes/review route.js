const express = require("express");
const { protect } = require("../services/auth services");

const router = express.Router({
  mergeParams: true,
}); /* دا تبع اني اجيب ريفيو لبروداكت معين
بيقرا اللي جاي من بروداكت
*/
const {
  createReview,
  getAllreviews,
  getOnereview,
  updateReview,
  deleteReview,
  setProductIdAndUserIdToBody,
  pickReviewFields,
} = require("../services/review services");
const {
  createReviewvalidator,
  getReviewValidator,
  updateReviewValidator,
  deleteReviewValidator,
} = require("../middlewares/review validator");

router
  .route("/")
  .get(getAllreviews)
  .post(
    protect,
    setProductIdAndUserIdToBody,
    createReviewvalidator,
    createReview,
  );
router
  .route("/:id")
  .get(getReviewValidator, getOnereview)
  .patch(protect, pickReviewFields, updateReviewValidator, updateReview)
  .delete(protect, deleteReviewValidator, deleteReview);

module.exports = router;
