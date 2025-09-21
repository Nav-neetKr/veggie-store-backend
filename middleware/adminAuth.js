const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

module.exports = function (req, res, next) {
  const role = req.user.role;
  if (role !== "admin") {
    return res
      .status(403)
      .json({ message: "Access denied. Requires admin role!" });
  }
  next();
};
