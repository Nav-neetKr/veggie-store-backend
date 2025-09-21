const router = require("express").Router();
const auth = require("../middleware/auth.js");
const Cart = require("../models/Cart.js");

router.post("/", auth, async (req, res, next) => {
  console.log("!!!!!!!!!!!!!!!!!!!! CART ROUTE WAS HIT !!!!!!!!!!!!!!!!!!!!");
  try {
    const usrId = req.user.id;
    const { productId, quantity } = req.body;
    const cart = await Cart.findOne({ user: usrId });
    if (!cart) {
      const newCart = new Cart({
        user: usrId,
        items: [{ product: productId, quantity: quantity }],
      });
      await newCart.save();
      await newCart.populate("items.product");
      console.log("Current Cart ", newCart);
      return res.status(201).json(newCart);
    } else {
      const index = cart.items.findIndex((item) =>
        item.product.equals(productId)
      );
      if (index > -1) {
        cart.items[index].quantity += quantity;
      } else {
        cart.items.push({ product: productId, quantity: quantity });
      }
      await cart.save();
      await cart.populate("items.product");
      console.log("Current Cart ", cart);
      return res.status(200).json(cart);
    }
  } catch (err) {
    next(err);
  }
});

router.get("/", auth, async (req, res) => {
  try {
    const id = req.user.id;
    const cart = await Cart.findOne({ user: id })
      .populate("items.product")
      .populate("user");
    if (!cart) {
      return res.status(200).json(cart);
    }
    return res.status(200).json(cart);
  } catch (err) {
    next(err);
  }
});

router.put("/:productId", auth, async (req, res) => {
  try {
    const id = req.user.id;
    const { productId } = req.params;
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: id }).populate("items.product");
    if (!cart) {
      return res.status(404).json({ message: "Cart Not Found" });
    }
    const index = cart.items.findIndex((it) =>
      it.product._id.equals(productId)
    );
    if (index > -1) {
      cart.items[index].quantity = quantity;
    } else {
      return res.status(404).json({ message: "Product not found in the Cart" });
    }
    const newCart = new Cart({
      user: id,
      items: cart.items.map((it) => ({
        product: it.product._id,
        quantity: it.quantity,
      })),
    });
    await newCart.save();
    console.log(newCart);
    return res.status(200).json(cart);
  } catch (err) {
    next(err);
  }
});

router.delete("/:productId", auth, async (req, res, next) => {
  console.log("---DELETE CART ROUTE WAS HIT---");
  try {
    const id = req.user.id;
    const { productId } = req.params;
    const cart = await Cart.findOne({ user: id });
    if (!cart) {
      return res.status(404).json({ message: "No cart found" });
    }
    console.log("Cart Before Pull --->>> ", cart.items);
    cart.items.pull({ product: productId });
    console.log("Cart After Pull --->>> ", cart.items);
    await cart.save();
    return res
      .status(200)
      .json(await Cart.findOne({ user: id }).populate("items.product"));
  } catch (error) {
    console.log("Error occured in Delete Cart route.");
    next(error);
  }
});

module.exports = router;
