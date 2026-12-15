const asyncWrapper = require("express-async-handler");
const cartModel = require("../models/cart model");
const couponModel = require("../models/coupons model");
const productModel = require("../models/product model");
const apiError = require("../utilis/api error");

const calcTotalcartPrice = (cart) => {
  let total = 0;
  cart.totalCartPrice = cart.cartItems.forEach((item) => {
    total += item.quantity * item.price;
  });
  cart.totalCartPrice = total;
};
exports.addTocart = asyncWrapper(async (req, res, next) => {
  const { productId, color } = req.body;
  const product = await productModel.findById(productId);
  if (!product) {
    return next(new apiError("product not found", 404));
  }
  //هنشوف اليوزر عنده عربيه تسوق ولا لا
  let cart = await cartModel.findOne({ user: req.user._id });
  if (!cart) {
    cart = await cartModel.create({ user: req.user._id, cartItems: [] });
  }
  //هنشوف المنتج و واللون موجودين قبل كدا ولالا
  const item = cart.cartItems.find(
    (i) => i.product.toString() === productId && i.color === color,
  ); //بنشوف الايتم الجديد موجود قبل كدا ولالا
  if (item) {
    //لو موجود
    item.quantity += 1;
  } else {
    cart.cartItems.push({ product: productId, color, price: product.price });
  }
  calcTotalcartPrice(cart);
  await cart.save();

  res.status(200).json({
    status: "success",
    message: "Product added to cart successfully",
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

exports.getCart = asyncWrapper(async (req, res, next) => {
  const cart = await cartModel.findOne({ user: req.user._id });

  if (!cart) {
    return next(new apiError("cart not found", 404));
  }

  res.status(200).json({
    status: "success",
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

// ازاله منتج معين من الكارت
exports.removeSpecificCartItem = asyncWrapper(async (req, res, next) => {
  const cart = await cartModel.findOneAndUpdate(
    { user: req.user._id },
    {
      $pull: { cartItems: { _id: req.params.itemId } }, // شيل المنتج اللي الاي دي بتاعه جاي فالبرامز
    },
    { new: true },
  );

  calcTotalcartPrice(cart);
  cart.save();

  res.status(200).json({
    status: "success",
    numOfCartItems: cart.cartItems.length,
    data: cart,
  });
});

//بحدث العدد لايتم معين
exports.updateQuantity = asyncWrapper(async (req, res, next) => {
  const { quantity } = req.body;

  if (!Number.isInteger(quantity) || quantity < 1) {
    return next(new apiError("invalid number", 400));
  }

  const cart = await cartModel.findOne({ user: req.user._id });
  let item;
  if (cart) {
    item = cart.cartItems.id(req.params.itemId);
  }

  if (!item) {
    return next(new apiError("item not found", 404));
  }

  item.quantity = quantity;
  calcTotalcartPrice(cart);
  await cart.save();

  res.status(200).json({ status: "success", data: cart });
});

// بشيل كل اللي فالكارت
exports.clearCart = asyncWrapper(async (req, res) => {
  await cartModel.findOneAndDelete({ user: req.user._id });

  res.status(204).send();
});

exports.applyCoupon = asyncWrapper(async (req, res, next) => {
  const coupon = await couponModel.findOne({
    name: req.body.coupon,
    expire: { $gt: Date.now() },
  });
  if (!coupon) {
    return next(new apiError("Coupon is invalid or expired", 400));
  }

  const cart = await cartModel.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("No cart for this user", 404));
  }

  const total = cart.totalCartPrice;
  cart.totalPriceAfterDiscount = Number(
    (total - (total * coupon.discount) / 100).toFixed(2),
  );
  /*
  to fixed=> لو الناتج مثلاى جه 160.6656565 دا مسنقعش يبقي سعر فا الداله دي بتاخد ارجيومنت بعدد الارقام اللي عايزها بعد العلامه 
  Number=> تو فيسكد بترجعلي نص وقيمه الحقل فالاسكيما نامبر فا الداله دي بتخلي الناتج رقم
  */
  cart.coupon = coupon.name;
  await cart.save();

  res.status(200).json({ data: cart });
});
