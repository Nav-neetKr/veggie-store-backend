const axios = require("axios");
require("dotenv").config();

const cliendId = process.env.PAYPAL_CLIENT_ID;
const clientSecret = process.env.PAYPAL_CLIENT_SECRET;
const base = "https://api-m.sandbox.paypal.com";

const generateAccessToken = async () => {
  try {
    if (!cliendId || !clientSecret) {
      throw new Error("MISSING_API_CREDENTIALS");
    }

    const auth = Buffer.from(cliendId + ":" + clientSecret).toString("base64");

    const response = await axios.post(
      `${base}/v1/oauth2/token`,
      "grant_type=client_credentials",
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Authorization: `Basic ${auth}`,
        },
      }
    );

    return response.data.access_token;
  } catch (err) {
    console.log("Failed to generate Access Token: ", err);
  }
};

module.exports = { generateAccessToken };
