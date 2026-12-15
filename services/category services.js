const categoryModel = require("../models/category model");
const factory = require("./handelers factory");

exports.addCategory = factory.createOne(categoryModel);

exports.getALLcategory = factory.getAll(categoryModel);

exports.getOneCtegory = factory.getOne(categoryModel);

exports.updateCategory = factory.updataOne(categoryModel);

exports.deleteCategory = factory.deleteOne(categoryModel);
