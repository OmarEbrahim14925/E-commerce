const mongoose = require("mongoose");
const validator = require("validator");
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: [true, "name required"],
    },
    slug: {
      type: String,
      lowercase: true,
    },
    email: {
      type: String,
      required: [true, "email required"],
      unique: true,
      lowercase: true,
      validate: validator.isEmail,
    },
    phone: String,
    profileImg: String,
    password: {
      type: String,
      required: [true, "password required"],
      minlength: [6, "Too short password"],
    },
    role: {
      type: String,
      enum: ["user", "admin"], //enum => بتحدد القيم المسموحه
      default: "user",
    },
    active: {
      //بتساعدني اني اعرف حاله الحساب هل لسه موجود ولا اتعمله حذف
      type: Boolean,
      default: true,
    },
    //الجزء الخاص ب ال forget password

    passwordResetCode: String,
    //الكود المؤقت اللي هنبعته لما يسجل بالايميل عشان نسمحله يغير الباسورد
    passwordResetExpires: Date,
    // وقت انتهاء الكود
    passwordResetVerified: Boolean,
    // لو دخل الكود صح يبعت ترو عشان نسمح يغير الباسورد

    wishlist: [
      {
        //قائمه المفضلات
        type: mongoose.Schema.ObjectId,
        ref: "Product",
      },
    ],
  },

  { timestamps: true },
);

module.exports = mongoose.model("User", userSchema);
