const router = require("express").Router();
const productRoutes = require("./product.route");
const orderRoutes = require("./order.route");

router.use("/products", productRoutes);
router.use("/orders", orderRoutes);

module.exports = router;
