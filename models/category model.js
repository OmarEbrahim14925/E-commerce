const mongoose = require("mongoose");
const categorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      minlength: 3,
      maxlength: 32,
    },
    slug: {
      type: String,
      lowercase: true,
    },
  },
  { timestamps: true },
);
//const categoryModel=new mongoose.model('Category',categorySchema)
module.exports = mongoose.model("Category", categorySchema);
