class ApiFeatures {
  constructor(mongooseQuery, queryString) {
    this.mongooseQuery = mongooseQuery; //= productmodel.find
    this.queryString = queryString; //=req.query
  }
  filter() {
    // هتلي مثلا المنتجات اللي السعر بتاعها اكبر من كذا او اصغر
    const queryStringObj = { ...this.queryString }; //خدنا نسخه منها عشان اما امسح يبقي بمسح فالنسخه مش الاصل
    const excludesField = ["sort", "page", "limit", "fields", "keyword"];
    excludesField.forEach((feild) => delete queryStringObj[feild]);

    //apply filteration (gt|gte|lt|lte)
    //بنضيف الدولار ساين
    let queryString = JSON.stringify(queryStringObj);
    queryString = queryString.replace(
      /\b(gt|gte|lt|lte)\b/g,
      (match) => `$${match}`,
    );
    this.mongooseQuery = this.mongooseQuery.find(JSON.parse(queryString));

    return this; //برجع الاوبجيكت عشان اعرف اضيف  الاوبجيتات التانيه فالسيفرس وتتنفذ
  }

  sorting() {
    //ترتيب وفقا لحاجه معينه السعر او التقييم وهكذا
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(",").join(" "); //  الغرض اني اشيل الكوما لو جايلي تصنيفين للترتيب عشان لو فضلت موجوده مش هياخد غير تصنيف واحد لان مونجوس بيفصل بمسافه مش كوما
      // split =>[price ,sold] join=> price sold
      this.mongooseQuery = this.mongooseQuery.sort(sortBy);
    } else {
      this.mongooseQuery = this.mongooseQuery.sort("-createdAt"); // لو مضفتش فالكوييري اي سورت هيرتبهم تلقائي من الاحدث
    }
    return this;
  }

  limitFields() {
    // رجعلي البروداكتس ولكن بحقول معينه
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(",").join(" ");

      this.mongooseQuery = this.mongooseQuery.select(fields);
    } else {
      this.mongooseQuery = this.mongooseQuery.select("-__v");
    }
    return this;
  }

  search(modelName) {
    //البحث بكلمه
    if (this.queryString.keyword) {
      let query = {};
      if (modelName === "products") {
        query.$or = [
          { title: { $regex: this.queryString.keyword, $options: "i" } }, //$regax تستخدم للبحث عن كلمه معينه
          //$options:'i' // ميبقاش حساس للحروف
          { description: { $regex: this.queryString.keyword, $options: "i" } },
        ];
      } else {
        query = { name: { $regex: this.queryString.keyword, $options: "i" } };
      }
      this.mongooseQuery = this.mongooseQuery.find(query);
    }
    return this;
  }

  paginate(countDocuments) {
    //عدد العناصر الموجوده
    const query = this.queryString;
    const limit = query.limit || 3;
    const page = query.page || 1;
    const skip = (page - 1) * limit;
    const endIndex = page * limit;

    //pagination result
    const pagination = {};
    pagination.currentPage = page;
    pagination.limit = limit;
    pagination.numberOfPages = Math.ceil(countDocuments / limit); //ceil بتقرب لفوق

    //next and pervious page
    if (endIndex < countDocuments) {
      pagination.next = page + 1;
    }
    if (skip > 0) {
      pagination.prev = page - 1;
    }

    this.mongooseQuery = this.mongooseQuery.limit(limit).skip(skip);
    this.paginationResult = pagination;

    return this;
  }
}
module.exports = ApiFeatures;
