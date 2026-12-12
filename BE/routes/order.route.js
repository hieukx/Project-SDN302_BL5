const router = require('express').Router();
const mongoose = require('mongoose');
const orderController = require('../controllers/order.controller');
const {
    validateOrderId,
    validateCreateOrder,
    validateUpdateOrderStatus,
} = require('../middlewares/validateOrder.middleware');

// TODO: Thay bằng middleware auth.js và role.js thật khi tích hợp Auth
const DEFAULT_TEST_USER_ID = 'a00000000000000000000002';

const requireAuth = (req, res, next) => {
    if (req.user) return next();

    const headerUserId = req.headers['x-user-id'];
    const headerRole = req.headers['x-user-role'];

    if (headerUserId && !mongoose.Types.ObjectId.isValid(headerUserId)) {
        return res.status(400).json({ message: 'Header x-user-id không hợp lệ' });
    }

    req.user = {
        _id: headerUserId || DEFAULT_TEST_USER_ID,
        role: headerRole === 'admin' ? 'admin' : 'user',
    };
    return next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có quyền thực hiện thao tác này' });
    }
    return next();
};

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

