const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload image");
const { protect } = require("../services/auth services");
const allowedTo = require("../middlewares/allowed to");
const {
  getALLproducts,
  getOneproduct,
  addProduct,
  updateProduct,
  deleteProduct,
  setImagesToBody,
} = require("../services/product services");
const {
  getProductValidator,
  addProductvalidator,
  updateProductValidator,
  deleteProductValidator,
} = require("../middlewares/product validator");
const reviewRoute = require("../routes/review route");

router.use("/:productId/reviews", reviewRoute); // دا بيبعت للرفيو اي دي البروداكت اللي عايوزين نجيبه تقييمه

router
  .route("/")
  .get(getALLproducts)
  .post(
    protect,
    allowedTo("admin"),
    upload.fields([
      { name: "imageCover", maxCount: 1 },
      { name: "images", maxCount: 5 },
    ]),
    setImagesToBody,
    addProductvalidator,
    addProduct,
  );

router
  .route("/:id")
  .get(getProductValidator, getOneproduct)
  .patch(protect, allowedTo("admin"), updateProductValidator, updateProduct)
  .delete(protect, allowedTo("admin"), deleteProductValidator, deleteProduct);

module.exports = router;
