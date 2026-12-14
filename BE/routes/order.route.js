const router = require('express').Router();
const orderController = require('../controllers/order.controller');
const { requireAuth } = require('../middlewares/auth');
const { requireAdmin } = require('../middlewares/role');
const {
    validateOrderId,
    validateCreateOrder,
    validateUpdateOrderStatus,
} = require('../middlewares/validateOrder.middleware');

router.post('/', requireAuth, validateCreateOrder, orderController.createOrder);
router.get('/my', requireAuth, orderController.getMyOrders);

router.get('/', requireAuth, requireAdmin, orderController.getAllOrders);
router.put(
    '/:id/status',
    requireAuth,
    requireAdmin,
    validateOrderId,
    validateUpdateOrderStatus,
    orderController.updateOrderStatus
);

module.exports = router;

