const apiError = require("../utilis/api error");
const asyncWrapper = require("express-async-handler");

const allowedTo = (...roles) =>
  asyncWrapper(async (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new apiError("You are not allowed to access this route", 403),
      );
    }
    next();
  });
module.exports = allowedTo;
