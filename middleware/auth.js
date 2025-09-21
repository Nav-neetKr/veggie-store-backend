const jwt = require("jsonwebtoken");

module.exports = function (req, res, next) {
  const authHeader = req.header("Authorization");
  if (!authHeader) {
    return res.status(401).json({ message: "No token, authorization denied" });
  }

  try {
    const startsWith = authHeader.split(" ")[0];
    const token = authHeader.split(" ")[1];
    if (startsWith !== "Bearer") {
      return res.status(401).json({ message: "Token is not valid" });
    }
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded.user;
    next();
  } catch (err) {
    next(err);
  }
};
