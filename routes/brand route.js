const express = require("express");
const router = express.Router();
const { protect } = require("../services/auth services");
const allowedTo = require("../middlewares/allowed to");
const {
  deleteBrand,
  updateBrand,
  getOnebrand,
  getAllbrands,
  addBrands,
} = require("../services/brand services");

const {
  getBrandValidator,
  updateBrandValidator,
  deleteBrandValidator,
  addBrandvalidator,
} = require("../middlewares/brand validator");

router
  .route("/")
  .get(getAllbrands)
  .post(protect, allowedTo("admin"), addBrandvalidator, addBrands);

router
  .route("/:id")
  .get(getBrandValidator, getOnebrand)
  .patch(protect, allowedTo("admin"), updateBrandValidator, updateBrand)
  .delete(protect, allowedTo("admin"), deleteBrandValidator, deleteBrand);

module.exports = router;
