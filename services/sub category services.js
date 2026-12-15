const subcategoryModel = require("../models/sub category model");
const factory = require("./handelers factory");

exports.setcategoryIdtoParams = (req, res, next) => {
  //الجزء دا تبع اضافه صب كاتيجوري فا بشيك لو مجاليش اي دي لكاتيجوري فالبودي وجالي فالبرامز بحط اللي جات فالبرامز
  if (!req.body.category) req.body.category = req.params.categoryId;
  next();
};

exports.getALLsubcategory = factory.getAll(subcategoryModel);
exports.addSubcategory = factory.createOne(subcategoryModel);
exports.getoneSubcategory = factory.getOne(subcategoryModel);
exports.updateSubcategory = factory.updataOne(subcategoryModel);
exports.deleteSubcategory = factory.deleteOne(subcategoryModel);
