const { check, body, validationResult } = require("express-validator");
const apiError = require("../utilis/api error");
const slugify = require("slugify");

const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.getcategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.updatecategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  body("name").custom((val, { req }) => {
    req.body.slug = slugify(val);
    return true; //معناها كمل الحقل اللي هو body("name") تمام
  }),
  validatorMiddleware,
];

exports.deletecategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.addcategoryValidator = [
  check("name")
    .notEmpty()
    .withMessage("Category required")
    .isLength({ min: 3 })
    .withMessage("Too short category name")
    .isLength({ max: 32 })
    .withMessage("Too long category name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true; //معناها كمل الحقل اللي هو body("name") تمام
    }),
  validatorMiddleware,
];
