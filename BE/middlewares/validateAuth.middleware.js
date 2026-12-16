const Joi = require('joi');

const NAME_PATTERN = /^[\p{L}\p{N}\s.'-]+$/u;
const PASSWORD_NO_WHITESPACE_PATTERN = /^\S+$/;
const PHONE_PATTERN = /^(0|\+84)[0-9]{8,10}$/;

const emailField = Joi.string()
    .trim()
    .lowercase()
    .max(255)
    .email()
    .required()
    .messages({
        'string.base': 'Email phải là chuỗi ký tự',
        'string.empty': 'Email không được để trống',
        'string.email': 'Định dạng email không hợp lệ',
        'string.max': 'Email tối đa 255 ký tự',
        'any.required': 'Email là bắt buộc',
    });

const passwordField = Joi.string()
    .min(6)
    .max(100)
    .pattern(PASSWORD_NO_WHITESPACE_PATTERN)
    .required()
    .messages({
        'string.base': 'Mật khẩu phải là chuỗi ký tự',
        'string.empty': 'Mật khẩu không được để trống',
        'string.min': 'Mật khẩu phải có ít nhất 6 ký tự',
        'string.max': 'Mật khẩu tối đa 100 ký tự',
        'string.pattern.base': 'Mật khẩu không được chứa khoảng trắng',
        'any.required': 'Mật khẩu là bắt buộc',
    });

const registerSchema = Joi.object({
    name: Joi.string()
        .trim()
        .min(2)
        .max(100)
        .pattern(NAME_PATTERN)
        .required()
        .messages({
            'string.base': 'Họ tên phải là chuỗi ký tự',
            'string.empty': 'Họ tên không được để trống',
            'string.min': 'Họ tên tối thiểu 2 ký tự',
            'string.max': 'Họ tên tối đa 100 ký tự',
            'string.pattern.base': 'Họ tên chứa ký tự không hợp lệ',
            'any.required': 'Họ tên là bắt buộc',
        }),
    email: emailField,
    password: passwordField,
    confirmPassword: Joi.string()
        .custom((value, helpers) => {
            const { password } = helpers.state.ancestors[0] || {};
            if (value !== password) {
                return helpers.error('any.only');
            }
            return value;
        })
        .optional()
        .messages({
            'string.base': 'Mật khẩu xác nhận phải là chuỗi ký tự',
            'string.empty': 'Vui lòng nhập mật khẩu xác nhận',
            'any.only': 'Mật khẩu xác nhận không khớp với mật khẩu',
        }),
    phone: Joi.string()
        .trim()
        .allow('')
        .pattern(PHONE_PATTERN)
        .default('')
        .messages({
            'string.base': 'Số điện thoại phải là chuỗi ký tự',
            'string.pattern.base': 'Số điện thoại không hợp lệ',
        }),
    address: Joi.string()
        .trim()
        .allow('')
        .max(300)
        .default('')
        .messages({
            'string.base': 'Địa chỉ phải là chuỗi ký tự',
            'string.max': 'Địa chỉ tối đa 300 ký tự',
        }),
});

const loginSchema = Joi.object({
    email: emailField,
    password: passwordField,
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

const validateBodyObject = (req, res) => {
    const body = req.body === undefined ? {} : req.body;
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        res.status(400).json({
            message: 'Dữ liệu gửi lên phải là JSON object hợp lệ',
        });
        return null;
    }
    return body;
};

const validateRegister = (req, res, next) => {
    const body = validateBodyObject(req, res);
    if (!body) return undefined;

    const { error, value } = registerSchema.validate(body, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        return res.status(400).json({
            message: 'Dữ liệu đăng ký không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    delete value.confirmPassword;
    req.body = value;
    return next();
};

const validateLogin = (req, res, next) => {
    const body = validateBodyObject(req, res);
    if (!body) return undefined;

    const { error, value } = loginSchema.validate(body, {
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
