const router = require('express').Router();
const productController = require('../controllers/product.controller');
const { uploadProductImages } = require('../middlewares/upload.middleware');
const {
    validateObjectId,
    validateCreateProduct,
} = require('../middlewares/validateProduct.middleware');

const requireAdmin = [];

router.get('/:id', validateObjectId, productController.getProductById);

router.post(
    '/',
    ...requireAdmin,
    uploadProductImages,
    validateCreateProduct,
    productController.createProduct
);

module.exports = router;
