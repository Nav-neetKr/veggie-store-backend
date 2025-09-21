const User = require("../models/User");
const router = require("express").Router();
const bcrypt = require("bcrypt");
const auth = require("../middleware/auth");
const jwt = require("jsonwebtoken");
const { body, validationResult } = require("express-validator");
const saltRounds = 10;

const registrationRules = [
  body("userName", "Username is required").not().isEmpty(),
  body("email", "Please enter a valid email address").isEmail(),
  body("password", "Password must be 6 or more characters").isLength({
    min: 6,
  }),
];

router.post("/register", registrationRules, async (req, res, next) => {
  console.log("Request Body:", req.body);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  try {
    const { userName, email, password } = req.body;
    const filter = {};
    filter.email = email;
    const users = await User.find(filter);
    if (users.length > 0) {
      return res.status(409).json({ message: "Email is already taken" });
    }
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newUser = new User({ userName, email, password: hashedPassword });
    const savedUser = await newUser.save();

    res.status(201).json({
      id: savedUser._id,
      userName: savedUser.userName,
      email: savedUser.email,
    });
  } catch (error) {
    next(error);
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const usr = await User.findOne({ email });
    if (!usr) {
      return res.status(400).json({ message: "User not found!" });
    }
    const match = await bcrypt.compare(password, usr.password);
    if (!match) {
      return res.status(400).json({ message: "Incorrect Password!" });
    }

    console.log("User Found in DB: ", usr);

    const payload = {
      user: { id: usr._id, role: usr.role },
    };

    console.log("Jwt payload being created ", payload);

    const token = jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.status(200).json({ token, role: usr.role });
  } catch (err) {
    next(err);
  }
});

router.get("/api/users/me", auth, async (req, res) => {
  try {
    const id = req.user.id;
    const user = await User.findById(id).select("-password");
    return res.status(200).json(user);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
