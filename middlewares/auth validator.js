const { check, body, validationResult } = require("express-validator");
const slugify = require("slugify");
const validator = require("validator");
const User = require("../models/user model");
const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.registerValidator = [
  check("name").notEmpty().withMessage("must be not empty"),
  check("email")
    .notEmpty()
    .withMessage("email required")
    .isEmail()
    .withMessage("invalid email address")
    .custom((email) =>
      User.findOne({ email: email }).then((user) => {
        if (user) {
          return Promise.reject(new Error("email already in use"));
        }
      }),
    ),
  check("password")
    .notEmpty()
    .withMessage("password required")
    .isLength({ min: 6 })
    .withMessage("must be more 6 letters"),

  validatorMiddleware,
];

exports.loginValidator = [
  check("email")
    .notEmpty()
    .withMessage("email required")
    .isEmail()
    .withMessage("invalid email address"),

  check("password")
    .notEmpty()
    .withMessage("password required")
    .isLength({ min: 6 })
    .withMessage("must be more 6 letters"),

  validatorMiddleware,
];
