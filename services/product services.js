const productModel = require("../models/product model");
const { json } = require("express");
const factory = require("./handelers factory");

exports.getALLproducts = factory.getAll(productModel, "products", {
  path: "category",
  select: "name -_id",
});

exports.getOneproduct = factory.getOne(productModel, {
  path: "category",
  select: "name -_id",
});

exports.addProduct = factory.createOne(productModel);

exports.updateProduct = factory.updataOne(productModel);

exports.deleteProduct = factory.deleteOne(productModel);

/*
هنا احنا بنجيب الصوره من ريك دوت فايل لريك دوت بودي

الصوره بتاعت الكوفر بيخش منها نسخه واحده فا بنجيب الصوره من ريك دوت فايل
ومن المعلومات بتاعتها اسمها اللي موجود فيه فايل نيم

اما ف جزء الصور ف فيه كذا صور فابنعمل ماب وهي اراي بتمشي علي كل العناصر ونطلع الفايل نيم

وليه map مش forEach؟
لأن forEach مبترجّعش حاجة، وmap بترجّع array جديدة، وإحنا محتاجين الـ array دي نخزّنها في req.body.images.


*/

exports.setImagesToBody = (req, res, next) => {
  if (req.files && req.files.imageCover) {
    req.body.imageCover = req.files.imageCover[0].filename;
  }
  if (req.files && req.files.images) {
    req.body.images = req.files.images.map((img) => img.filename);
  }
  next();
};
