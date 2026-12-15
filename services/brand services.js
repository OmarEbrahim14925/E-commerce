const brandModel = require("../models/brands model");
const factory = require("./handelers factory");

exports.addBrands = factory.createOne(brandModel);

exports.getAllbrands = factory.getAll(brandModel);

exports.getOnebrand = factory.getOne(brandModel);

exports.updateBrand = factory.updataOne(brandModel);

exports.deleteBrand = factory.deleteOne(brandModel);
