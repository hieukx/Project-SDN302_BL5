const fs = require('fs');
const Joi = require('joi');
const mongoose = require('mongoose');

const VALID_CATEGORIES = ['ao', 'quan', 'vay', 'phu-kien'];

const cleanupUploadedFiles = (files = []) => {
    for (const file of files) {
        if (file && file.path) {
            fs.unlink(file.path, () => {});
        }
    }
};

const parseStringArray = (value) => {
    if (value === undefined || value === null || value === '') return undefined;
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (!trimmed) return [];
        if (trimmed.startsWith('[')) {
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map((item) => String(item).trim()).filter(Boolean);
                }
            } catch {
            }
        }
        return trimmed
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
    }
    return value;
};

const normalizeBodyArrays = (body = {}) => {
    const normalized = { ...body };
    for (const field of ['sizes', 'colors', 'images']) {
        if (normalized[field] !== undefined) {
            normalized[field] = parseStringArray(normalized[field]);
        }
    }
    return normalized;
};

const createProductSchema = Joi.object({
    name: Joi.string().trim().min(2).max(200).required().messages({
        'string.empty': 'Tên sản phẩm không được để trống',
        'string.min': 'Tên sản phẩm tối thiểu 2 ký tự',
        'any.required': 'Tên sản phẩm là bắt buộc',
    }),
    description: Joi.string().trim().allow('').default(''),
    price: Joi.number().min(0).required().messages({
        'number.base': 'Giá sản phẩm phải là số',
        'number.min': 'Giá sản phẩm phải lớn hơn hoặc bằng 0',
        'any.required': 'Giá sản phẩm là bắt buộc',
    }),
    category: Joi.string()
        .valid(...VALID_CATEGORIES)
        .required()
        .messages({
            'any.only': `Danh mục phải thuộc một trong các giá trị: ${VALID_CATEGORIES.join(', ')}`,
            'any.required': 'Danh mục sản phẩm là bắt buộc',
        }),
    stock: Joi.number().integer().min(0).required().messages({
        'number.base': 'Tồn kho phải là số nguyên',
        'number.integer': 'Tồn kho phải là số nguyên',
        'number.min': 'Tồn kho phải lớn hơn hoặc bằng 0',
        'any.required': 'Tồn kho là bắt buộc',
    }),
    sizes: Joi.array().items(Joi.string().trim().min(1)).default([]),
    colors: Joi.array().items(Joi.string().trim().min(1)).default([]),
    images: Joi.array().items(Joi.string().trim().min(1)).default([]),
});

const updateProductSchema = Joi.object({
    name: Joi.string().trim().min(2).max(200).messages({
        'string.empty': 'Tên sản phẩm không được để trống',
        'string.min': 'Tên sản phẩm tối thiểu 2 ký tự',
    }),
    description: Joi.string().trim().allow(''),
    price: Joi.number().min(0).messages({
        'number.base': 'Giá sản phẩm phải là số',
        'number.min': 'Giá sản phẩm phải lớn hơn hoặc bằng 0',
    }),
    category: Joi.string()
        .valid(...VALID_CATEGORIES)
        .messages({
            'any.only': `Danh mục phải thuộc một trong các giá trị: ${VALID_CATEGORIES.join(', ')}`,
        }),
    stock: Joi.number().integer().min(0).messages({
        'number.base': 'Tồn kho phải là số nguyên',
        'number.integer': 'Tồn kho phải là số nguyên',
        'number.min': 'Tồn kho phải lớn hơn hoặc bằng 0',
    }),
    sizes: Joi.array().items(Joi.string().trim().min(1)),
    colors: Joi.array().items(Joi.string().trim().min(1)),
    images: Joi.array().items(Joi.string().trim().min(1)),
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

const validateObjectId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'ID sản phẩm không hợp lệ' });
    }
    return next();
};

const validateCreateProduct = (req, res, next) => {
    const normalized = normalizeBodyArrays(req.body);
    const { error, value } = createProductSchema.validate(normalized, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({
            message: 'Dữ liệu sản phẩm không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    req.body = value;
    return next();
};

const validateUpdateProduct = (req, res, next) => {
    const normalized = normalizeBodyArrays(req.body);
    const { error, value } = updateProductSchema.validate(normalized, {
        abortEarly: false,
        stripUnknown: true,
    });

    if (error) {
        cleanupUploadedFiles(req.files);
        return res.status(400).json({
            message: 'Dữ liệu cập nhật sản phẩm không hợp lệ',
            errors: formatJoiErrors(error),
        });
    }

    const hasUploadedFiles = Array.isArray(req.files) && req.files.length > 0;
    if (Object.keys(value).length === 0 && !hasUploadedFiles) {
        return res.status(400).json({ message: 'Vui lòng cung cấp ít nhất một trường cần cập nhật' });
    }

    req.body = value;
    return next();
};

module.exports = {
    validateObjectId,
    validateCreateProduct,
    validateUpdateProduct,
};
