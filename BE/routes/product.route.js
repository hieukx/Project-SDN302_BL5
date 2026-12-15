const router = require('express').Router();
const productController = require('../controllers/product.controller');
const { requireAuth } = require('../middlewares/auth');
const { requireAdmin } = require('../middlewares/role');
const { uploadProductImages } = require('../middlewares/upload.middleware');
const {
    validateObjectId,
    validateCreateProduct,
    validateUpdateProduct,
} = require('../middlewares/validateProduct.middleware');

router.get('/', productController.getProduct);
router.get('/:id', validateObjectId, productController.getProductById);
router.post('/', requireAuth, requireAdmin, uploadProductImages, validateCreateProduct, productController.createProduct);
router.put('/:id', requireAuth, requireAdmin, validateObjectId, uploadProductImages, validateUpdateProduct, productController.updateProduct);
router.delete('/:id', requireAuth, requireAdmin, validateObjectId, productController.deleteProduct);

module.exports = router;
