const Joi = require('joi');
const mongoose = require('mongoose');

const CATEGORIES = ['ao', 'quan', 'vay', 'phu-kien'];

const toArray = (val) => {
    if (Array.isArray(val)) return val.map((v) => String(v).trim()).filter(Boolean);
    if (typeof val === 'string') return val.split(',').map((v) => v.trim()).filter(Boolean);
    return val;
};

const createSchema = Joi.object({
    name: Joi.string().trim().min(2).max(200).required(),
    description: Joi.string().trim().allow('').default(''),
    price: Joi.number().min(0).required(),
    category: Joi.string().valid(...CATEGORIES).required(),
    stock: Joi.number().integer().min(0).required(),
    sizes: Joi.array().items(Joi.string().trim()).default([]),
    colors: Joi.array().items(Joi.string().trim()).default([]),
    images: Joi.array().items(Joi.string().trim()).default([]),
});

const updateSchema = Joi.object({
    name: Joi.string().trim().min(2).max(200),
    description: Joi.string().trim().allow(''),
    price: Joi.number().min(0),
    category: Joi.string().valid(...CATEGORIES),
    stock: Joi.number().integer().min(0),
    sizes: Joi.array().items(Joi.string().trim()),
    colors: Joi.array().items(Joi.string().trim()),
    images: Joi.array().items(Joi.string().trim()),
});

const validateObjectId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'ID sản phẩm không hợp lệ' });
    }
    return next();
};

const validate = (schema) => (req, res, next) => {
    const body = { ...req.body };
    if (body.sizes !== undefined) body.sizes = toArray(body.sizes);
    if (body.colors !== undefined) body.colors = toArray(body.colors);
    if (body.images !== undefined) body.images = toArray(body.images);

    const { error, value } = schema.validate(body, { abortEarly: false, stripUnknown: true });
    if (error) {
        const errors = {};
        for (const item of error.details) {
            errors[item.path[0] || 'body'] = item.message;
        }
        return res.status(400).json({ message: 'Dữ liệu sản phẩm không hợp lệ', errors });
    }

    req.body = value;
    return next();
};

module.exports = {
    validateObjectId,
    validateCreateProduct: validate(createSchema),
    validateUpdateProduct: validate(updateSchema),
};
