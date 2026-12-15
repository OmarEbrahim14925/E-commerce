const mongoose = require("mongoose");
const Product = mongoose.model("Product");

const reviewSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      trim: true,
    },
    rating: {
      type: Number,
      min: [1, "Rating must be at least 1"],
      max: [5, "Rating must be at most 5"],
      required: [true, "Rating is required"],
    },
    user: {
      // العميل اللي هيقيم
      type: mongoose.Schema.ObjectId,
      ref: "User",
      required: [true, "Review must belong to a user"],
    },
    product: {
      // المنتج اللي هيتقيم
      type: mongoose.Schema.ObjectId,
      ref: "Product",
      required: [true, "Review must belong to a product"],
    },
  },
  { timestamps: true },
);
//
reviewSchema.statics.calcAverageRatingsAndQuantity = async function (
  productId,
) {
  const result = await this.aggregate([
    {
      $match: { product: productId },
    },
    {
      $group: {
        _id: "$product",
        avgRatings: { $avg: "$rating" },
        ratingsQuantity: { $sum: 1 },
      },
    },
  ]);

  if (result.length > 0) {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: result[0].avgRatings,
      ratingsQuantity: result[0].ratingsQuantity,
    });
  } else {
    await Product.findByIdAndUpdate(productId, {
      ratingsAverage: 0,
      ratingsQuantity: 0,
    });
  }
};

/*                                               شرح جزء الريتنج افريدج وكوانتتي
reviewSchema.statics.calcAverageRatingsAndQuantity
احنا عندنا دوال زي كريت وفايند فا عايزين نعمل داله تحسب الحاجه بتاعتنا 
statics دي اللي بنضيف عليهها الداله فالريفيو سكيما اللي بنبني منه الموديل

const result= await this.aggregate
زيس هنا هي الموديل فا استخدمنها لان وقت كتابه الداله احنا لسه معملمناش موديل
//وزيس عموما حاجه بتتحدد وقت النداء

$match
دي كلمه جاهزه ف مونجوس بديها البروداكت عشان تفلتر ويبقي هو بس
$group
دا بيجمعلي معلومات البروداكت وبنحسب من خلاله المتوسط والعدد

  const Product = mongoose.model("Product");
  بنستدعيها عشان نحدث الحقلين بتوعنا

*/
//لما اضيف تقييم بحسبله افريدجه
reviewSchema.post("save", async function () {
  await this.constructor.calcAverageRatingsAndQuantity(this.product); //this.constructor زيس هنا هي التقييم اللي اتحفظ والكونستراكتور هو ريفيو
});

//لما اعدل او امسح تقييم
reviewSchema.post(/^findOneAnd/, async function (doc) {
  ///^findOneAnd/ ايه حاجه تبدا بدول اللي هما findByIdAndUpdate و delete
  if (doc) {
    //doc التقييم الجديد
    await doc.constructor.calcAverageRatingsAndQuantity(doc.product);
  }
});

module.exports = mongoose.model("Review", reviewSchema);
