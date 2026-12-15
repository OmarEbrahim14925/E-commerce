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

exports.getSubcategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.updateSubcategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  body("name").custom((val, { req }) => {
    req.body.slug = slugify(val);
    return true; //معناها كمل الحقل اللي هو body("name") تمام
  }),
  validatorMiddleware,
];

exports.deleteSubcategoryValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.addSubcategoryValidator = [
  check("name")
    .notEmpty()
    .optional()
    .withMessage("subCategory required")
    .isLength({ min: 2 })
    .withMessage("Too short subcategory name")
    .isLength({ max: 32 })
    .withMessage("Too long subcategory name")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true; //معناها كمل الحقل اللي هو body("name") تمام
    }),
  check("category")
    .notEmpty()
    .withMessage("subCategory must be belong to category")
    .isMongoId()
    .withMessage("invalid category id format"),

  validatorMiddleware,
];
