const factory = require("./handelers factory");
const reviewModel = require("../models/review model");

exports.setProductIdAndUserIdToBody = (req, res, next) => {
  if (!req.body.product) req.body.product = req.params.productId;
  req.body.user = req.user._id;
  next();
};

exports.createReview = factory.createOne(reviewModel);
exports.getAllreviews = factory.getAll(reviewModel, "reviews");
exports.getOnereview = factory.getOne(reviewModel, "reviews");
exports.updateReview = factory.updataOne(reviewModel, "reviews");
exports.deleteReview = factory.deleteOne(reviewModel, "reviews");

// الجزء دا هدفه اننا ننقل البادي ف تحديث التقييم لصندوق تاني بدون اليوزر والبروداكت عشان ميتسجلش كتقييم جديد لنفس المستخهدم
//بالعربي مبيشوفش اي يوزر وبروداكت مكتوبين فالبادي
exports.pickReviewFields = (req, res, next) => {
  const allowed = {};
  if (req.body.rating !== undefined) allowed.rating = req.body.rating;
  if (req.body.comment !== undefined) allowed.comment = req.body.comment;
  req.body = allowed;
  next();
};
