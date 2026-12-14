const Joi = require('joi');

const registerSchema = Joi.object({
    name: Joi.string().trim().min(2).max(100).required().messages({
        'string.empty': 'Họ tên không được để trống',
        'string.min': 'Họ tên tối thiểu 2 ký tự',
        'string.max': 'Họ tên tối đa 100 ký tự',
        'any.required': 'Họ tên là bắt buộc',
    }),
    email: Joi.string().trim().lowercase().email().required().messages({
        'string.empty': 'Email không được để trống',
        'string.email': 'Định dạng email không hợp lệ',
        'any.required': 'Email là bắt buộc',
    }),
    password: Joi.string().min(6).max(100).required().messages({
        'string.empty': 'Mật khẩu không được để trống',
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
        'string.max': 'Mật khẩu tối đa 100 ký tự',
        'any.required': 'Mật khẩu là bắt buộc',
    }),
    phone: Joi.string()
        .trim()
        .allow('')
        .pattern(/^(0|\+84)[0-9]{8,10}$/)
        .default('')
        .messages({
            'string.pattern.base': 'Số điện thoại không hợp lệ',
        }),
    address: Joi.string().trim().allow('').max(300).default('').messages({
        'string.max': 'Địa chỉ tối đa 300 ký tự',
    }),
});

const loginSchema = Joi.object({
    email: Joi.string().trim().lowercase().email().required().messages({
        'string.empty': 'Email không được để trống',
        'string.email': 'Định dạng email không hợp lệ',
        'any.required': 'Email là bắt buộc',
    }),
    password: Joi.string().required().messages({
        'string.empty': 'Mật khẩu không được để trống',
        'any.required': 'Mật khẩu là bắt buộc',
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

const validateRegister = (req, res, next) => {
    const { error, value } = registerSchema.validate(req.body || {}, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(400).json({
            message: 'Dữ liệu đăng ký không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    req.body = value;
    return next();
};

const validateLogin = (req, res, next) => {
    const { error, value } = loginSchema.validate(req.body || {}, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(400).json({
            message: 'Dữ liệu đăng nhập không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    req.body = value;
    return next();
};

module.exports = {
    validateRegister,
    validateLogin,
};
