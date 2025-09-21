const mongoose = require("mongoose");

const vegetableSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, "Name is required"] },
    price: { type: Number, required: true },
    category: { type: String, enum: ["leafy", "root", "fruit"] },
    organic: { type: Boolean },
    imageUrl: { type: String },
    stock: { type: Number },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vegetable", vegetableSchema);
