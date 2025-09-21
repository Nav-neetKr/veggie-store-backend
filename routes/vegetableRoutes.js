const express = require("express");
const Vegetable = require("../models/Vegetable.js");
const { default: mongoose } = require("mongoose");
const auth = require("../middleware/auth.js");
const adminAuth = require("../middleware/adminAuth.js");
const upload = require("../config/multerConfig.js");
const multer = require("multer");
require("dotenv").config();

const router = express.Router();

const storage = multer.diskStorage({
  destination: "../uploads/products",
  filename: function (req, file, cb) {
    cb(
      null,
      file.fieldname + "-" + Date.now() + path.extname(file.originalname)
    );
  },
});

router.get("/", async (req, res) => {
  try {
    const { category, organic, sort, limit, pages } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (organic) filter.organic = organic === "true";

    const sortOptions = {};
    if (sort) {
      sortOptions.sort = 1;
    }

    const resultsLimit = parseInt(limit) || 10;
    const page = parseInt(pages) || 1;
    const cntTotal = await Vegetable.find(filter).countDocuments();
    const offSet = (page - 1) * resultsLimit;
    const totalPage = parseInt((cntTotal + resultsLimit - 1) / resultsLimit);
    const vegetableData = await Vegetable.find(filter)
      .sort(sortOptions)
      .skip(offSet)
      .limit(resultsLimit);

    res.status(200).json({
      data: vegetableData,
      pagination: {
        cntTotal,
        totalPage,
        currentPage: page,
        limit: resultsLimit,
      },
    });
  } catch (error) {
    next(error);
  }
});

router.post(
  "/",
  [auth, adminAuth, upload.single("productImage")],
  async (req, res) => {
    try {
      if (req.file) {
        req.body.imageUrl = `${req.protocol}://${req.get(
          "host"
        )}/${req.file.path.replace(/\\/g, "/")}`;
      }
      const vegetable = new Vegetable({
        name: req.body.name,
        price: req.body.price,
        category: req.body.category,
        stock: req.body.stock,
        imageUrl: req.body.imageUrl,
      });
      await vegetable.save();
      res.status(201).json(vegetable);
    } catch (error) {
      next(error);
    }
  }
);

router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const veg = await Vegetable.findById(id);
    if (!veg) {
      return res.status(404).json({ message: "Vegetable not found" });
    }
    res.status(200).json(veg);
  } catch (error) {
    next(error);
  }
});

router.put(
  "/:id",
  [auth, adminAuth, upload.single("productImage")],
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const updatedData = req.body;
      if (req.file) {
        updatedData.imageUrl = `${req.protocol}://${req.get(
          "host"
        )}/${req.file.path.replace(/\\/g, "/")}`;
      }
      const response = await Vegetable.findByIdAndUpdate(id, updatedData, {
        new: true,
      });
      if (!response) {
        return res.status(404).json({ message: "Vegetable not found" });
      }
      res.status(200).json(response);
    } catch (error) {
      next(error);
    }
  }
);

router.delete("/:id", [auth, adminAuth], async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid ID" });
    }
    const veg = await Vegetable.findByIdAndDelete(id);
    if (!veg) {
      return res.status(404).json({ message: "Vegetable not found" });
    }
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

module.exports = router;
