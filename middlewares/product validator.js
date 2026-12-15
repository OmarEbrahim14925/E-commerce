const { check, body, validationResult } = require("express-validator");
const Category = require("../models/category model");
const subcategory = require("../models/sub category model");
const slugify = require("slugify");

const validatorMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }
  next();
};

exports.addProductvalidator = [
  check("title")
    .isLength({ min: 3 })
    .withMessage("must be at least 3 chars")
    .notEmpty()
    .withMessage("Product required")
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true; //معناها كمل الحقل اللي هو body("name") تمام
    }),
  ,
  check("description")
    .notEmpty()
    .withMessage("Product description is required")
    .isLength({ max: 2000 })
    .withMessage("Too long description"),
  check("quantity")
    .notEmpty()
    .withMessage("Product quantity is required")
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("sold")
    .optional()
    .isNumeric()
    .withMessage("Product quantity must be a number"),
  check("price")
    .notEmpty()
    .withMessage("Product price is required")
    .isNumeric()
    .withMessage("Product price must be a number")
    .isLength({ max: 32 })
    .withMessage("To long price"),
  check("priceAfterDiscount")
    .optional()
    .isNumeric()
    .withMessage("Product priceAfterDiscount must be a number")
    .toFloat() //انو ممكن يبقي فلوت عادي
    .custom((value, { req }) => {
      // value هي قيمه الحقل اللي تفحصه
      if (req.body.price <= value) {
        throw new Error("priceAfterDiscount must be lower than price");
      }
      return true;
    }),
  check("colors")
    .optional()
    .isArray()
    .withMessage("availableColors should be array of string"),
  check("imageCover").notEmpty().withMessage("Product imageCover is required"),
  check("images")
    .optional()
    .isArray()
    .withMessage("images should be array of string"),
  check("category")
    .notEmpty()
    .withMessage("Product must be belong to a category")
    .isMongoId()
    .withMessage("Invalid ID formate")
    .custom(
      (
        categoryId, // بنتاكد ان الكاتيجوري اللي المستخدم بعتها موجوده فقاعده البيانات
      ) =>
        Category.findById(categoryId).then((category) => {
          if (!category) {
            return Promise.reject(`no category for this id ${categoryId}`);
          }
        }),
    ),

  check("subcategories")
    .optional()
    .isArray()
    .isMongoId()
    .withMessage("Invalid ID formate")
    .custom(
      (
        subCategoryIds, // بنناكد ان الصب كاتيجوريز اللي مبعوته موجوده عندنا
      ) =>
        subcategory
          .find({ _id: { $exists: true, $in: subCategoryIds } })
          .then((result) => {
            if ((result.length = 0 || result.length != subCategoryIds.length)) {
              return Promise.reject("invalid subcategoriesIds");
            }
          }),
    )
    .custom(
      //هنتاكد ان الصب كاتيجوريز تابعه للكاتيجوري اللي البروداكت متسجل فيه
      (
        val,
        { req }, //val هي قيمه الصب فاالبادي
      ) =>
        subcategory
          .find({ category: req.body.category }) //بيجيب كل الصب كاتيجوري اللي تابعه للكاتيجوري
          .then((subcategories) => {
            const subCategoriesIdsinDB = []; //هدفنا اننا نطلع الاي دي بتاع الصب كاتيجوريز اللي لقيناها
            subcategories.forEach((subCategory) => {
              subCategoriesIdsinDB.push(subCategory._id.toString()); //الاي دي اللي جاي من المستخدم بيكون استرينج فانا بحول الاي دي اللي جاي من الداتا بيز لسترينج عشان اعرف اقارنهم
            });
            if (!val.every((v) => subCategoriesIdsinDB.includes(v))) {
              return Promise.reject("sub category not belong to category id");
            }
          }),
    ),

  check("brand").optional().isMongoId().withMessage("Invalid ID formate"),
  check("ratingsAverage")
    .optional()
    .isNumeric()
    .withMessage("ratingsAverage must be a number")
    .isLength({ min: 1 })
    .withMessage("Rating must be above or equal 1.0")
    .isLength({ max: 5 })
    .withMessage("Rating must be below or equal 5.0"),
  check("ratingsQuantity")
    .optional()
    .isNumeric()
    .withMessage("ratingsQuantity must be a number"),
  validatorMiddleware,
];

exports.getProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  validatorMiddleware,
];

exports.updateProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  body("title")
    .optional()
    .custom((val, { req }) => {
      req.body.slug = slugify(val);
      return true; //معناها كمل الحقل اللي هو body("name") تمام
    }),
  validatorMiddleware,
];

exports.deleteProductValidator = [
  check("id").isMongoId().withMessage("Invalid ID formate"),
  validatorMiddleware,
];
