const Joi = require('joi');
const mongoose = require('mongoose');

const VALID_ORDER_STATUSES = ['pending', 'shipping', 'completed', 'cancelled'];

const createOrderSchema = Joi.object({
    shippingAddress: Joi.string().trim().min(5).max(300).required().messages({
        'string.empty': 'Địa chỉ giao hàng không được để trống',
        'string.min': 'Địa chỉ giao hàng tối thiểu 5 ký tự',
        'string.max': 'Địa chỉ giao hàng tối đa 300 ký tự',
        'any.required': 'Địa chỉ giao hàng là bắt buộc',
    }),
    phone: Joi.string()
        .trim()
        .pattern(/^(0|\+84)[0-9]{8,10}$/)
        .required()
        .messages({
            'string.empty': 'Số điện thoại không được để trống',
            'string.pattern.base': 'Số điện thoại không hợp lệ',
            'any.required': 'Số điện thoại là bắt buộc',
        }),
});

const updateOrderStatusSchema = Joi.object({
    status: Joi.string()
        .valid(...VALID_ORDER_STATUSES)
        .required()
        .messages({
            'any.only': `Trạng thái phải thuộc một trong các giá trị: ${VALID_ORDER_STATUSES.join(', ')}`,
            'any.required': 'Trạng thái đơn hàng là bắt buộc',
        }),
});

const formatJoiErrors = (error) => {
    const errors = {};
    for (const detail of error.details) {
        const key = detail.path.join('.') || 'body';
        if (!errors[key]) {
            errors[key] = detail.message;
        }
    }
    return errors;
};

const validateOrderId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'ID đơn hàng không hợp lệ' });
    }
    return next();
};

const validateCreateOrder = (req, res, next) => {
    const { error, value } = createOrderSchema.validate(req.body || {}, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(400).json({
            message: 'Dữ liệu đặt hàng không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    req.body = value;
    return next();
};

const validateUpdateOrderStatus = (req, res, next) => {
    const { error, value } = updateOrderStatusSchema.validate(req.body || {}, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(400).json({
            message: 'Trạng thái cập nhật không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    req.body = value;
    return next();
};

module.exports = {
    validateOrderId,
    validateCreateOrder,
    validateUpdateOrderStatus,
};

