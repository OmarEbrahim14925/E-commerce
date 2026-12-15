const express = require("express");
const router = express.Router();
const {
  getUsers,
  getOneUser,
  deleteOneUser,
  updateOneUser,
  addUser,
} = require("../services/user services");
const { protect } = require("../services/auth services");
const allowedTO = require("../middlewares/allowed to");

router
  .route("/")
  .get(protect, allowedTO("admin"), getUsers)
  .post(protect, allowedTO("admin"), addUser);

router
  .route("/:id")
  .get(protect, allowedTO("admin"), getOneUser)
  .patch(protect, allowedTO("admin"), updateOneUser)
  .delete(protect, allowedTO("admin"), deleteOneUser);

module.exports = router;
