const mongoose = require("mongoose");
const subCategorySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      minlength: 2,
      maxlength: 32,
    },
    slug: {
      type: String,
      lowercase: true,
    },
    //subcategory child of category بقوله ان
    category: {
      type: mongoose.Schema.ObjectId, //objectid refere to id of parent category
      ref: "Category",
      required: true,
    },
  },
  { timestamps: true },
);
module.exports = mongoose.model("SubCategory", subCategorySchema);
