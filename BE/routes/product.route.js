const router = require('express').Router();
const productController = require('../controllers/product.controller');
const { validateObjectId } = require('../middlewares/validateProduct.middleware');

router.get('/:id', validateObjectId, productController.getProductById);

module.exports = router;
