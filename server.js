const express = require("express");
const morgan = require("morgan");
const apiError = require("./utilis/api error");
const globalError = require("./middlewares/err middlware");
const cors = require("cors");
const path = require("path");

const app = express();
require("dotenv").config();
const { webhookCheckout } = require("./services/order sevices");
app.post(
  "/webhook-checkout", //"/webhook-checkout" هو المسار اللي Stripe بيبعت عليه. وهو نفسه اللي كتبناه في أمر stripe listen. ف التيرمنال
  express.raw({ type: "application/json" }), //express.raw(...) بتخلّي req.body يفضل خام، زي ما Stripe بعتها. بتاخد argument واحد: إعدادات، وtype بيحدد نوع الطلب.
  webhookCheckout,
);
//middlewares
app.use(express.json());
if (process.env.NODE_ENV == "development") {
  app.use(morgan("dev"));
}
//conect with database
const dbConnection = require("./config/db connect");

//routes
app.use(cors());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));
/*
الخطوة 1: __dirname
ده عنوان الفولدر اللي فيه اللي هو اكسبريس بروجيكت server.js على جهازك

الخطوة 2: path.join(__dirname, "uploads")

بتلزق العنوان ده بكلمة uploads، فتطلع عنوان فولدر الصور الكامل: D:\express project\uploads

الخطوة 3: express.static(...)
بتاخد العنوان ده وبتقول: "أي ملف جوه الفولدر ده، ابعته للمتصفح لو طلبه."

الخطوة 4: app.use("/uploads", ...)
بتحدد إمتى الكلام ده يشتغل: بس لما الرابط يبدأ بـ /uploads.


*/
app.set("query parser", "extended"); // يخلي اكسبريس يحولprice[gte]=50 لاوبجيكت متداخل //
// ضيقته عشان الكويري بتاعت الفيلتر فالبروداكتس تشتغل

const categoryRoutes = require("./routes/category routes");
const subcategoryRoutes = require("./routes/sub category route");
const brandRoutes = require("./routes/brand route");
const productRoutes = require("./routes/product route");
const authRoutes = require("./routes/auth route");
const userRoutes = require("./routes/user route");
const reviewRoutes = require("./routes/review route");
const wishlistRoutes = require("./routes/wishlist route");
const cartRoutes = require("./routes/cart route");
const couponRoutes = require("./routes/coupon route");
const orderRoutes = require("./routes/order route");

app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/subcategories", subcategoryRoutes);
app.use("/api/v1/brands", brandRoutes);
app.use("/api/v1/products", productRoutes);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/users", userRoutes);
app.use("/api/v1/reviews", reviewRoutes);
app.use("/api/v1/wishlists", wishlistRoutes);
app.use("/api/v1/carts", cartRoutes);
app.use("/api/v1/coupons", couponRoutes);
app.use("/api/v1/orders", orderRoutes);

//not found route and sent the error to global
app.all("*wildcard", (req, res, next) => {
  next(new apiError(`can't find this route ${req.originalUrl}`, 400, "fail"));
});

//global error handling=>invalid search
app.use(globalError);

const server = app.listen(process.env.PORT || 7000, () => {
  console.log("app running");
});

// handling error outside express(like database)
process.on("unhandledRejection", (err) => {
  console.error(`unhandledRejection Error:${err.name} ${err.message}`);
  server.close(process.exit(1));
});
