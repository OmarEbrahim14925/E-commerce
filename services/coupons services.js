const factory = require("./handelers factory");
const couponModel = require("../models/coupons model");

exports.addCoupon = factory.createOne(couponModel);

exports.getALLcoupons = factory.getAll(couponModel);

exports.getOnecoupon = factory.getOne(couponModel);

exports.updatecoupon = factory.updataOne(couponModel);

exports.deletecoupon = factory.deleteOne(couponModel);
