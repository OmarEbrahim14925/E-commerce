const userModel = require("../models/user model");
const bcrypt = require("bcryptjs");
const factory = require("../services/handelers factory");
const asyncWrapper = require("express-async-handler");
const apiError = require("../utilis/api error");
const slugify = require("slugify");

exports.getUsers = factory.getAll(userModel);

exports.getOneUser = factory.getOne(userModel);

exports.deleteOneUser = factory.deleteOne(userModel);

exports.updateOneUser = factory.updataOne(userModel);

exports.addUser = asyncWrapper(async (req, res) => {
  const { name, email, password, role } = req.body;

  const user = await userModel.create({
    name,
    slug: slugify(name),
    email,
    password: await bcrypt.hash(password, 12),
    role,
  });
  const userData = user.toObject();
  delete userData.password;
  res.status(201).json({ data: userData });
});
