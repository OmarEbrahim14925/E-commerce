const express = require("express");
const router = express.Router();
const categoryServices = require("../services/category services");
const { protect } = require("../services/auth services");
const allowedTo = require("../middlewares/allowed to");
const {
  getcategoryValidator,
  addcategoryValidator,
  deletecategoryValidator,
  updatecategoryValidator,
} = require("../middlewares/category validator");
const subcategoryRoute = require("./sub category route");

router.use("/:categoryId/subcategories", subcategoryRoute); // دا تبع اني اجيب صب كاتيجوريز لكاتيجوري معين

router
  .route("/")
  .post(
    protect,
    allowedTo("admin"),
    addcategoryValidator,
    categoryServices.addCategory,
  )
  .get(protect, categoryServices.getALLcategory);

router
  .route("/:id")
  .get(getcategoryValidator, categoryServices.getOneCtegory)
  .patch(
    protect,
    allowedTo("admin"),
    updatecategoryValidator,
    categoryServices.updateCategory,
  )
  .delete(
    protect,
    allowedTo("admin"),
    deletecategoryValidator,
    categoryServices.deleteCategory,
  );

module.exports = router;
