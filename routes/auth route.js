const express = require("express");
const router = express.Router();

const {
  registerValidator,
  loginValidator,
} = require("../middlewares/auth validator");
const {
  register,
  login,
  forgetPassword,
  verifyResetCode,
  resetPassword,
} = require("../services/auth services");
router.route("/signup").post(registerValidator, register);
router.route("/login").post(loginValidator, login);
router.route("/forgetPassword").post(forgetPassword);
router.route("/verifyResetCode").post(verifyResetCode);
router.route("/resetPassword").post(resetPassword);

module.exports = router;
