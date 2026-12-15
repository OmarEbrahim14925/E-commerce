const asyncWrapper = require("express-async-handler");
const apiError = require("../utilis/api error");
const ApiFeatures = require("../utilis/ApiFeatures");

exports.deleteOne = (model) =>
  asyncWrapper(async (req, res, next) => {
    const document = await model.findByIdAndDelete(req.params.id);
    if (!document) {
      return next(
        new apiError(`No document for this id ${req.params.id}`, 404),
      );
    }
    res.status(200).json({ message: true });
  });

exports.updataOne = (model) =>
  asyncWrapper(async (req, res, next) => {
    const document = await model.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    if (!document) {
      return next(new apiError("document not found", 404, "error"));
    }
    res.status(200).json({ data: document });
  });

exports.createOne = (model) =>
  asyncWrapper(async (req, res, next) => {
    const newDocument = await model.create(req.body);
    res.status(201).json({ data: newDocument });
  });

exports.getOne = (model, population) =>
  asyncWrapper(async (req, res, next) => {
    let query = model.findById(req.params.id);
    if (population) {
      query = query.populate(population);
    }
    const document = await query;

    if (!document) {
      return next(new apiError("document not found", 404));
    }
    res.status(200).json({ data: document });
  });

exports.getAll = (model, modelName, population) =>
  asyncWrapper(async (req, res, next) => {
    let filter = {};
    if (req.params.categoryId) filter = { category: req.params.categoryId }; // دا بيخليني اجيب الصب كاتيجوريز لكاتجوري معين
    if (req.params.productId) filter = { product: req.params.productId }; // دا بيخليني اجيب التقيمات لبروداكت معين

    const documentCount = await model.countDocuments(filter); // عشلان وانا بحسب عددد الصفحات تبقي بالنسبه لحدد الصب كاتيجوريز اللي راجعه مش توتال الصب كاتجويزfilter
    const apifeatures = new ApiFeatures(model.find(filter), req.query)
      .filter()
      .search(modelName)
      .sorting()
      .limitFields()
      .paginate(documentCount);

    //excute query
    let { mongooseQuery, paginationResult } = apifeatures;
    if (population) {
      mongooseQuery = mongooseQuery.populate(population);
    }
    const documents = await mongooseQuery;

    res
      .status(200)
      .json({ results: documents.length, paginationResult, data: documents });
  });
