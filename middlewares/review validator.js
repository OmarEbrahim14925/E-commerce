const { check, body, validationResult } = require("express-validator");
const reviewModel = require("../models/review model");

const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.createReviewvalidator = [
  check("comment").optional().isString().withMessage("Comment must be text"),
  check("rating")
    .notEmpty()
    .withMessage("Rating is required")
    .isFloat({ min: 1, max: 5 })
    .withMessage("Rating must be between 1 and 5"),
  ,
  check("user").isMongoId().withMessage("Invalid user id"),
  check("product")
    .isMongoId()
    .withMessage("Invalid product id")
    .custom(async (val, { req: req }) => {
      const review = await reviewModel.findOne({
        user: req.body.user,
        product: val,
      });
      if (review) {
        throw new Error("You already reviewed this product");
      }
    }),
  validatorMiddleware,
];

exports.getReviewValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.updateReviewValidator = [
  check("id")
    .isMongoId()
    .withMessage("invalid id")
    .bail() //لو الفحص بتاع الاي دي وقف مش بتخدلنا علي كاستم اصلا
    .custom(async (val, { req }) => {
      const review = await reviewModel.findById(val);
      if (!review) {
        throw new Error(`No review for this id ${val}`);
      }
      if (review.user.toString() !== req.user._id.toString()) {
        throw new Error("You are not allowed to perform this action");
      }
    }),
  validatorMiddleware,
];

exports.deleteReviewValidator = [
  check("id")
    .isMongoId()
    .withMessage("invalid id")
    .bail()
    .custom(async (val, { req }) => {
      const review = await reviewModel.findById(val);
      if (!review) {
        throw new Error(`No review for this id ${val}`);
      }
      if (
        req.user.role != "admin" &&
        review.user.toString() !== req.user._id.toString()
      ) {
        throw new Error("You are not allowed to perform this action");
      }
    }),
  validatorMiddleware,
];
