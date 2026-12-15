//cb(error,القيمه)
const multer = require("multer");
const apiError = require("../utilis/api error");

//دوره باختصار إنه بيجاوب على سؤالين: الصورة هتتحفظ فين (destination)، وهتتسمّى إيه (filename).
const storage = multer.diskStorage({
  destination: "uploads",
  filename: (req, file, cb) => {
    /*file=>معلومات الملف اللي اترفع , cb=> داله بناديها اما اخلص  واديها الاسم*/
    const extantion = file.mimetype.split("/")[1];
    cb(null, `product-${Date.now()}.${extantion}`);
  },
});

const fileFilter = (req, file, cb) => {
  // بنتاكد ان نوع الملف صوره
  if (file.mimetype.startsWith("image")) {
    cb(null, true);
  } else {
    cb(new apiError("Only images are allowed", 400), false);
  }
};

const upload = multer({
  // تجميع إعدادات الرفع (مكان الحفظ، فلتر النوع، حد الحجم) في أداة upload
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // حجم الصوره 2 جيجا بالبايت
});

module.exports = upload;
