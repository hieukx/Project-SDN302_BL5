const router = require("express").Router();
const productController = require("../controllers/product.controller");
const { uploadProductImages } = require("../middlewares/upload.middleware");
const {
  validateObjectId,
  validateCreateProduct,
  validateUpdateProduct,
} = require("../middlewares/validateProduct.middleware");

const { requireAuth } = require("../middlewares/auth");
const { requireAdmin: checkAdmin } = require("../middlewares/role");

const requireAdmin = [requireAuth, checkAdmin];
router.get("/", productController.getProduct);
router.get("/:id", validateObjectId, productController.getProductById);

router.post(
  "/",
  ...requireAdmin,
  uploadProductImages,
  validateCreateProduct,
  productController.createProduct,
);

router.put(
  "/:id",
  ...requireAdmin,
  validateObjectId,
  uploadProductImages,
  validateUpdateProduct,
  productController.updateProduct,
);

router.delete(
  "/:id",
  ...requireAdmin,
  validateObjectId,
  productController.deleteProduct,
);

module.exports = router;
