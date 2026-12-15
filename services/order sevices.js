const asyncWrapper = require("express-async-handler");
const apiError = require("../utilis/api error");
const orderModel = require("../models/order model");
const cartModel = require("../models/cart model");
const productModel = require("../models/product model");
const stripe = require("stripe")(process.env.STRIPE_SECRET); //بنربط ستريب بحسابي عشان الفلوس تتحول لحسابي

exports.createCashOrder = asyncWrapper(async (req, res, next) => {
  const cart = await cartModel.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("No cart for this user", 404));
  }

  const orderPrice = cart.totalPriceAfterDiscount
    ? cart.totalPriceAfterDiscount
    : cart.totalCartPrice;

  const order = await orderModel.create({
    user: req.user._id,
    cartItems: cart.cartItems,
    shippingAddress: req.body.shippingAddress,
    totalOrderPrice: orderPrice,
  });

  const bulkOption = cart.cartItems.map((item) => ({
    updateOne: {
      filter: { _id: item.product },
      update: { $inc: { quantity: -item.quantity, sold: item.quantity } },
    },
  }));
  await productModel.bulkWrite(bulkOption);

  /*
  بنعمل ماب تمشي علي كل بروداكت تحدث الكميه واتباع قد ايه بعدين نبعتها لداله جهازه اسمها
  bulkWrite دي بترسل كل التعديلات ف طلب واحد للداتا بيز 
فا الجزء دا خاص بالبروداكت وبعدها بنعنمل ديليت للكارت
  
  */

  await cartModel.findByIdAndDelete(cart._id);

  res.status(201).json({ status: "success", data: order });
});

exports.checkoutSession = asyncWrapper(async (req, res, next) => {
  const cart = await cartModel.findOne({ user: req.user._id });
  if (!cart) {
    return next(new apiError("No cart for this user", 404));
  }

  const orderPrice = cart.totalPriceAfterDiscount
    ? cart.totalPriceAfterDiscount
    : cart.totalCartPrice;

  const session = await stripe.checkout.sessions.create({
    //جهزلي صفحه دفع بالبيانات اللي هديهالك
    line_items: [
      //قايمه البنود اللي هتظهر للعميل ف صفحه الدفع
      {
        price_data: {
          //السعر والعملة واسم البند.
          currency: "egp",
          unit_amount: Math.round(orderPrice * 100), //السعر بالقرش عشان ستريب مبيفهمش غير القرش
          product_data: { name: `Order for ${req.user.name}` },
        },
        quantity: 1, //بنحط المنتجات فبند واحد عشان الخصم يتحسب مره واحده
      },
    ],
    mode: "payment" /*
    مود في منها انواع
    payment: العميل بيدفع مرة واحدة، زي ما بيشتري طلب.
subscription: اشتراك بيتسحب منه كل شهر، زي نتفليكس.
setup: بس يحفظ الكارت من غير ما يسحب.
    
    */,
    success_url: `${req.protocol}://${req.get("host")}/` /**
   في حال اكمل الدفع او ماكملش برجعه للصفحه الرئيسيه\
   req.protocol: http.
req.get("host"): localhost:5001
    */,
    cancel_url: `${req.protocol}://${req.get("host")}/`,
    customer_email: req.user.email,
    client_reference_id: cart._id.toString(), //بعد ما العميل يدفع، Stripe هيبلّغنا: "الدفع نجح". لكن لازم نعرف الدفع ده بتاع أنهي عربية.
    metadata: {
      shippingAddress: JSON.stringify(req.body.shippingAddress || {}),
    }, //مكان نحفظ فيه بيانات إضافية. حطينا فيه عنوان الشحن كنص (JSON.stringify بتحوّل الـ object لنص). والجزء || {} معناه: لو العميل مبعتش عنوان، حط object فاضي بدل ما يضرب خطأ.
  });

  res.status(200).json({ status: "success", url: session.url });
});

exports.webhookCheckout = (req, res) => {
  //ويب هوك داله بنستخدمها عشان نستلم رساله الاستريب انا الدفع تم
  const signature = req.headers["stripe-signature" /*الحقل اللي فيه الختم */]; //req.headers هي ظهر الخطاب: معلومات عن الخطاب مش جزء من محتواه، زي الطابع وعنوان المرسل. وبتتكتب كـ object.
  let event;

  try {
    //بنتاكد ان الرساله جايه من ستريب فعلا
    event = stripe.webhooks.constructEvent(
      //الدالة دي بتفتح الخطاب وتتأكد من الختم. بتاخد 3 حاجات:
      req.body, //محتوي الخطاب
      signature, //الختم اللي استريب حطه فالهيدر بتاع الرساله
      process.env.STRIPE_WEBHOOK_SECRET, //استريب بيختم الرساله والويب هوك بيختمها والاتنين يتقارنو ببعض
    );
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    console.log(
      "Payment completed for cart:",
      event.data.object.client_reference_id,
    );
    /**
     * event=> الخطاب كله
     * .data: القسم اللي فيه بيانات الحدث
     * .object: جلسة الدفع اللي عملناها بـ checkout.sessions.create.
     * .client_reference_id: id العربية، اللي حطيناه في الجلسة وقت ما عملناها.
     */
  }

  res.status(200).json({ received: true });
};
