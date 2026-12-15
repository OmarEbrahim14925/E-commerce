const { check, validationResult } = require("express-validator");
// استخدم نفس validatorMiddleware اللي في باقي ملفات الـ validators

const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.createCouponValidator = [
  check("name")
    .notEmpty()
    .withMessage("Coupon name required")
    .isLength({ min: 3 })
    .withMessage("Too short coupon name"),
  check("expire")
    .notEmpty()
    .withMessage("Coupon expire date required")
    .isISO8601() // داله جاهزه لفحص شكل التاريخ
    .withMessage("Invalid date, use YYYY-MM-DD")
    .custom((val) => {
      // يكون تاريخ الانتهاء فالمستقبل يعني ميكونش عدا
      if (new Date(val).getTime() <= Date.now()) {
        throw new Error("Expire date must be in the future");
      }
      /**
       * val =>القيمه اللي باعتها السمتخدم
       * Date(val) =>  بتحول التاريخ لقيمه يفهمها جافسكريبت
       * .getTime()=>تحوّل التاريخ لـ رقم كبير: عدد الملي ثواني  عشان تعرف تقارنه ب ديت ناو
       */
      return true;
    }),
  check("discount")
    .notEmpty()
    .withMessage("Coupon discount required")
    .isFloat({ min: 1, max: 100 })
    .withMessage("Discount must be between 1 and 100"),
  validatorMiddleware,
];

exports.updateCouponValidator = [
  check("id").isMongoId().withMessage("Invalid id"),
  check("name")
    .optional()
    .isLength({ min: 3 })
    .withMessage("Too short coupon name"),
  check("expire")
    .optional()
    .isISO8601()
    .withMessage("Invalid date, use YYYY-MM-DD")
    .custom((val) => {
      if (new Date(val).getTime() <= Date.now()) {
        throw new Error("Expire date must be in the future");
      }
      return true;
    }),
  check("discount")
    .optional()
    .isFloat({ min: 1, max: 100 })
    .withMessage("Discount must be between 1 and 100"),
  validatorMiddleware,
];

exports.getCouponValidator = [
  check("id").isMongoId().withMessage("Invalid id"),
  validatorMiddleware,
];

exports.deleteCouponValidator = [
  check("id").isMongoId().withMessage("Invalid id"),
  validatorMiddleware,
];
