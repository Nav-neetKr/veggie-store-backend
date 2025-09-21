const express = require("express");
const router = express.Router();
const Vegetable = require("../models/Vegetable");

const app = express();

app.use(express.json());

router.post("/", async (req, res) => {
  try {
    const veg = new Vegetable(req.body);
    await veg.save();
    res.status(201).json(veg);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
