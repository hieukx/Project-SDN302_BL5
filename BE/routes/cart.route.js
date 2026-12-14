const router = require('express').Router();
const Joi = require('joi');
const { isObjectIdOrHexString } = require('mongoose');
const { requireAuth } = require('../middlewares/auth');
const { authorizeRoles } = require('../middlewares/role');
const { getCart, addItem, updateItem, deleteItem } = require('../controllers/cart.controller');

const quantity = Joi.number().integer().min(1).strict().messages({
    'any.required': 'Vui lòng nhập số lượng.',
    'number.base': 'Số lượng phải là số.',
    'number.integer': 'Số lượng phải là số nguyên.',
    'number.min': 'Số lượng phải từ 1 trở lên.',
});
const variant = Joi.string().trim().allow('').default('');
const addSchema = Joi.object({
    productId: Joi.string().hex().length(24).required().messages({
        'any.required': 'Vui lòng chọn sản phẩm.',
        'string.base': 'ID sản phẩm không hợp lệ.',
        'string.empty': 'ID sản phẩm không hợp lệ.',
        'string.hex': 'ID sản phẩm không hợp lệ.',
        'string.length': 'ID sản phẩm không hợp lệ.',
    }),
    size: variant,
    color: variant,
    quantity: quantity.default(1),
});
const updateSchema = Joi.object({ quantity: quantity.required() });

function validateBody(schema) {
    return (req, res, next) => {
        const { error, value } = schema.validate(req.body ?? {});
        if (error) return res.status(400).json({ message: error.details[0].message });
        req.body = value;
        return next();
    };
}

function validateItemId(req, res, next) {
    if (!isObjectIdOrHexString(req.params.itemId)) {
        return res.status(400).json({ message: 'ID dòng giỏ hàng không hợp lệ.' });
    }
    return next();
}

router.use(requireAuth, authorizeRoles('user'));
router.get('/', getCart);
router.post('/', validateBody(addSchema), addItem);
router.put('/:itemId', validateItemId, validateBody(updateSchema), updateItem);
router.delete('/:itemId', validateItemId, deleteItem);

module.exports = router;
