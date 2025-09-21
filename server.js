const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db.js");
const vegetableRoutes = require("./routes/vegetableRoutes.js");
const errorMiddleware = require("./middleware/errorMiddleware.js");
const { query } = require("express-validator");

require("dotenv").config();

const app = express();
connectDB();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(__dirname + "/uploads"));

//Basic Route for testing
app.get("/", (req, res) => {
  res.send("Vegetable store API is running...");
});

app.use("/api/vegetables", vegetableRoutes);

// API routes
// app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/cart", require("./routes/cartRoutes.js"));
app.use("/api/paypal", require("./routes/paypalRoutes.js"));

app.use(errorMiddleware);

//Server Listening
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
