const router = require("express").Router();
const { default: mongoose } = require("mongoose");
const auth = require("../middleware/auth");
const Cart = require("../models/Cart");

const Order = require("../models/Order");

router.post("/", auth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const cart = await Cart.findOne({ user: userId }).populate("items.product");
    if (!cart) {
      return res.status(404).json({ message: "Cart is empty" });
    }
    const totalAmount = cart.items.reduce(
      (accumulate, curItem) =>
        accumulate + curItem.product.price * curItem.quantity,
      0
    );
    const order = new Order({
      user: userId,
      items: cart.items.map((it) => ({
        product: it.product._id,
        price: it.product.price,
        quantity: it.quantity,
      })),
      totalAmount: totalAmount,
      status: "Pending",
    });
    const response = await order.save();
    console.log("Response", response);
    await Cart.deleteMany({ user: userId });
    return res.status(201).json(order);
  } catch (error) {
    next(error);
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const orders = await Order.find({ user: userId })
      .sort({ createdAt: -1 })
      .populate("items.product");

    console.log("Orders: ", orders);
    if (!orders.length || !orders) {
      return res.status(200).json([]);
    }
    return res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
