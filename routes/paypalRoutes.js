const router = require("express").Router();
const auth = require("../middleware/auth");
const base = "https://api-m.sandbox.paypal.com";
const axios = require("axios");

const { generateAccessToken } = require("../config/paypal");
const { model } = require("mongoose");

router.post("/create-order", auth, async (req, res, next) => {
  try {
    const accessToken = await generateAccessToken();

    const orderPayload = {
      intent: "CAPTURE",
      purchase_units: [
        {
          amount: {
            currency_code: "USD",
            value: "1.00",
          },
        },
      ],
    };

    const response = await axios.post(
      `${base}/v2/checkout/orders`,
      orderPayload,
      {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    res.status(201).json({ orderId: response.data.id });
  } catch (err) {
    console.error("Failed to create order:", err);
    next(err);
  }
});

module.exports = router;
