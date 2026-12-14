const router = require("express").Router();
const authRoutes = require("./auth.route");
const productRoutes = require("./product.route");
const orderRoutes = require("./order.route");

router.use("/auth", authRoutes);
router.use("/products", productRoutes);
router.use("/orders", orderRoutes);

module.exports = router;
