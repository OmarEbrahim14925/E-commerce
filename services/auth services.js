const userModel = require("../models/user model");
const bcrypt = require("bcryptjs");
const asyncWrapper = require("express-async-handler");
const apiError = require("../utilis/api error");
const slugify = require("slugify");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const sendEmail = require("../utilis/send email");

exports.register = asyncWrapper(async (req, res, next) => {
  const { name, email, password } = req.body;

  const user = await userModel.create({
    name,
    slug: slugify(name),
    email,
    password: await bcrypt.hash(password, 12),
  });
  const userData = user.toObject();
  delete userData.password;
  /*
هنا انا مش عايز الباسورد يرجع فالريسبونس فا خزنت 
الداتا اللي راجعه ك دوكيومن ف متغير وحولتها 
لاوبجيكت عشان اقدر اعدل عليها واشيل الباسورد

*/

  res.status(201).json({ data: userData });
});

exports.login = asyncWrapper(async (req, res, next) => {
  const { email, password } = req.body;
  const user = await userModel.findOne({ email: email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(new apiError("Incorrect email or password", 401));
  }
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE_TIME,
  });

  const userData = user.toObject();
  delete userData.password;

  res.status(200).json({ data: userData, token });
});

exports.protect = asyncWrapper(async (req, res, next) => {
  //هدفها اننا نحمب الراواتس وميفتحهاش غير حد معاع توكين
  let token; //بتشيك انو اليوزر بعت توكين
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith("Bearer")
  ) {
    token = req.headers.authorization.split(" ")[1];
  }

  if (!token) {
    return next(new apiError("You are not logged in", 401));
  }

  let decoded; //بشوف التوكين صح ولا لا
  try {
    decoded = jwt.verify(
      token,
      process.env.JWT_SECRET,
    ); /* التوكين والعميل بيعمل لوجين بياخد ختم من الرقم السري ف وانا بتاكد من التوكين بشوف الختم هو ولا لا */
  } catch (err) {
    return next(new apiError("Invalid or expired token", 401));
  }

  const user = await userModel.findById(decoded.userId); //هنا ان بتشيك خلال مده صلاحيه التوكين ان هل اليوزر موجود لسه واكتيف ولا لا
  /* ليه decoded.userId 
لان لما التوكين بيتصحح بترجه الباي لود بتاع بيانات التوكين فيها اليوزر اي دي اللي مخزنينه  
  */
  if (!user || !user.active) {
    return next(new apiError("User not found or inactive", 401));
  }

  req.user = user; //بخزن اليوزر فريك دوت يوزر عشان اعرف اقراه بعد البروتيكت
  next();
});

exports.forgetPassword = asyncWrapper(async (req, res, next) => {
  //نبعت الكود عالايميل
  const { email } = req.body;
  const user = await userModel.findOne({ email: email });
  if (!user) {
    return next(new apiError("user not found", 404));
  }
  const code = Math.floor(100000 + Math.random() * 900000).toString(); //جزء الكود العشوائي
  /*
الخطوة 1: Math.random()
الدالة دي مبتاخدش arguments. بترجّع رقم عشري عشوائي بين 0 و1 (ومش بتوصل 1 أبدًا)، زي 0.4821

لخطوة 2: نكبّره
نضربه في 900000، فيبقى بين 0 و900000:

الخطوة 3: نزوّد 100000
عشان الرقم يبدأ من 100000 على الأقل، فيبقى دايمًا 6 أرقام:

لخطوة 4: Math.floor()
الدالة دي بتاخد argument واحد: رقم عشري. وبتشيل الجزء العشري وبترجّع رقم صحيح.

والـ toString() بتحوّله لنص، عشان نقدر نشفّره بعد كده.
*/

  user.passwordResetCode = crypto //بنستخدم كريبتو فتشفير الكود افضل من بيكربت
    .createHash("sha256") //اللي بين علامات اتنصيص دا كود التشفير ثابت
    .update(code)
    .digest("hex"); //يرجه الناتج حروف وارقام
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  /*Date.now()بترجع الوقت الحالي باللمي ثانيه واحنا بنحول العشر دقايق بضربها فستين فميه
   عشان تبقي عشر دقايق بالمللي ثانيه
   فا بنقوله الوقت من وقت ارسال الكود زائد عشر دقايق */
  user.passwordResetVerified = false;
  await user.save();

  try {
    //جرب تبعت الكود عالايميل
    await sendEmail({
      email: user.email,
      subject: "Your password reset code (valid for 10 min)",
      message: `Your reset code is: ${code}`,
    });
  } catch (err) {
    console.log(err);
    //لو حصل مشكله احذف القيم من اليوزر واحفظه زي مكان وابعت ايرور
    user.passwordResetCode = undefined;
    user.passwordResetExpires = undefined;
    user.passwordResetVerified = undefined;
    await user.save();
    return next(new apiError("Error sending email", 500));
  }
  res.status(200).json({ message: "Reset code sent to email" });
});

exports.verifyResetCode = asyncWrapper(async (req, res, next) => {
  //نتاكد ان الكود اللي دخله العميل هو الكود اللي اتبعتله وان لسه صلاحيته مستمره

  const { resetCode } = req.body;
  const hashedCode = crypto
    .createHash("sha256")
    .update(resetCode)
    .digest("hex");
  const user = await userModel.findOne({
    passwordResetCode: hashedCode,
    passwordResetExpires: { $gt: Date.now() }, //وقت الانتهاء اكبر من الوقت الحالي
  });
  if (!user) {
    return next(new apiError("Reset code is invalid or expired", 400));
  }
  user.passwordResetVerified = true;
  await user.save();

  res.status(200).json({ status: "success" });
});

exports.resetPassword = asyncWrapper(async (req, res, next) => {
  //اعاده تعيين الباسورد
  const { email, newPassword } = req.body;

  const user = await userModel.findOne({ email });
  if (!user) {
    return next(new apiError("No user with this email", 404));
  }

  if (!user.passwordResetVerified) {
    return next(new apiError("Reset code not verified", 400));
  }

  user.password = await bcrypt.hash(newPassword, 12);

  user.passwordResetCode = undefined;
  user.passwordResetExpires = undefined;
  user.passwordResetVerified = undefined;
  await user.save();

  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE_TIME,
  });

  res.status(200).json({ token });
});
