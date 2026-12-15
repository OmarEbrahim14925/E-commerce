const asyncWrapper = require("express-async-handler");
const userModel = require("../models/user model");
const apiError = require("../utilis/api error");
/**
 هنشتغل علي احنا ان احنا نسمح لليوزر انو يضيف ولكن بدون تكرار
 */
exports.addToWishlist = asyncWrapper(async (req, res) => {
  const user = await userModel.findById(req.user._id);
  const exists = user.wishlist.some((id) => id.toString === req.body.productId);
  /*
some =>هي داله بتلف علي كل عنصر في الاراي اللي هي ويش ليست
id=> بيسمك الاي دي بتاع كل عنصر عندنا فالويش ليست يقارنه بالاي دي اللي اليوزر باعته
*/
  if (exists) {
    return next(new apiError("Product already in wishlist", 400));
  }

  user.wishlist.push(req.body.productId);
  await user.save();
  res.status(200).json({ data: user.wishlist });
});

exports.getWishlist = asyncWrapper(async (req, res, next) => {
  const user = await userModel.findById(req.user._id).populate("wishlist");

  res.status(200).json({
    results: user.wishlist.length,
    data: user.wishlist,
  });
});

exports.removeFromWishlist = asyncWrapper(async (req, res, next) => {
  const user = await userModel.findByIdAndUpdate(
    req.user._id,
    { $pull: { wishlist: req.params.productId } }, // في ويش ليست شيل العنصر اللي الايدي بتاعه جاي فالبرامز
    { new: true },
  );

  res.status(200).json({ data: user.wishlist });
});
