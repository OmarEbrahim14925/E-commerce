const { check, body, validationResult } = require("express-validator");
const slugify = require("slugify");

const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.addBrandvalidator = [
  check("title")
    .notEmpty()
    .withMessage("brand required")
    .isLength({ min: 2 })
    .withMessage("Too short brand name")
    .isLength({ max: 32 })
    .withMessage("Too long brand name"),
  body("title").custom((val, { req }) => {
    req.body.slug = slugify(val);
    return true; //معناها كمل الحقل اللي هو body("name") تمام
  }),

  validatorMiddleware,
];

exports.getBrandValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];

exports.updateBrandValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  body("title").custom((val, { req }) => {
    req.body.slug = slugify(val);
    return true; //معناها كمل الحقل اللي هو body("name") تمام
  }),
  validatorMiddleware,
];

exports.deleteBrandValidator = [
  check("id").isMongoId().withMessage("invalid id"),
  validatorMiddleware,
];
