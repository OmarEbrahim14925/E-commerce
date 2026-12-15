const express = require("express");
const { protect } = require("../services/auth services");
const allowedTo = require("../middlewares/allowed to");
const {
  addSubcategory,
  getALLsubcategory,
  deleteSubcategory,
  updateSubcategory,
  getoneSubcategory,
  setcategoryIdtoParams,
} = require("../services/sub category services");
const {
  addSubcategoryValidator,
  getSubcategoryValidator,
  updateSubcategoryValidator,
  deleteSubcategoryValidator,
} = require("../middlewares/sub category validator");
const router = express.Router({ mergeParams: true }); // دا تبع اني اجيب صب كاتيجوريز لكاتيجوري معين

router
  .route("/")
  .post(
    protect,
    allowedTo("admin"),
    setcategoryIdtoParams,
    addSubcategoryValidator,
    addSubcategory,
  )
  .get(getALLsubcategory);
router
  .route("/:id")
  .get(getSubcategoryValidator, getoneSubcategory)
  .patch(
    protect,
    allowedTo("admin"),
    updateSubcategoryValidator,
    updateSubcategory,
  )
  .delete(
    protect,
    allowedTo("admin"),
    deleteSubcategoryValidator,
    deleteSubcategory,
  );

module.exports = router;
