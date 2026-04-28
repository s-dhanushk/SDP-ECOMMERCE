require("dotenv").config();
const express = require("express");
const cors = require("cors");

const connectDB = require("./config/database");
const errorHandler = require("./middleware/errorHandler");

const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const orderRoutes = require("./routes/orders");
const adminRoutes = require("./routes/admin");
const uploadRoutes = require("./routes/uploads");

const app = express();
const PORT = process.env.PORT || 5001;

// ✅ Connect to MongoDB
connectDB();

// ✅ CORS (open for now – safe for deployment testing)
app.use(cors());

// 🔒 (Optional later – restrict to frontend)
// app.use(
//   cors({
//     origin: [
//       "http://localhost:5173",
//       process.env.CLIENT_URL,
//     ],
//     credentials: true,
//   })
// );

// ✅ Body parsing
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// ✅ Static uploads (note: not persistent on Render)
app.use("/uploads", express.static("uploads"));

// ✅ Health check route
app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "TribalCrafts API is running",
    timestamp: new Date().toISOString(),
  });
});

// ✅ API Routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/uploads", uploadRoutes);

// ✅ 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

// ✅ Error handler
app.use(errorHandler);

// ✅ Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});