const mongoose = require('mongoose');

const CATEGORIES = ['ao', 'quan', 'vay', 'phu-kien'];

const toArray = (value) => {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        return value.split(',').map((item) => item.trim()).filter(Boolean);
    }
    return [];
};

const validateObjectId = (req, res, next) => {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
        return res.status(400).json({ message: 'ID sản phẩm không hợp lệ' });
    }
    return next();
};

const validateCreateProduct = (req, res, next) => {
    const { name, description, price, category, stock, sizes, colors, images } = req.body || {};
    const errors = {};

    if (!name || String(name).trim().length < 2) {
        errors.name = 'Tên sản phẩm phải từ 2 ký tự trở lên';
    }
    if (price === undefined || price === '' || isNaN(Number(price)) || Number(price) < 0) {
        errors.price = 'Giá sản phẩm phải là số >= 0';
    }
    if (!CATEGORIES.includes(category)) {
        errors.category = 'Danh mục phải là ao, quan, vay hoặc phu-kien';
    }
    if (stock === undefined || stock === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
        errors.stock = 'Tồn kho phải là số nguyên >= 0';
    }

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Dữ liệu sản phẩm không hợp lệ', errors });
    }

    req.body = {
        name: String(name).trim(),
        description: description ? String(description).trim() : '',
        price: Number(price),
        category,
        stock: Number(stock),
        sizes: toArray(sizes),
        colors: toArray(colors),
        images: toArray(images),
    };
    return next();
};

const validateUpdateProduct = (req, res, next) => {
    const { name, description, price, category, stock, sizes, colors, images } = req.body || {};
    const errors = {};
    const data = {};

    if (name !== undefined) {
        if (String(name).trim().length < 2) {
            errors.name = 'Tên sản phẩm phải từ 2 ký tự trở lên';
        } else {
            data.name = String(name).trim();
        }
    }
    if (description !== undefined) {
        data.description = String(description).trim();
    }
    if (price !== undefined) {
        if (price === '' || isNaN(Number(price)) || Number(price) < 0) {
            errors.price = 'Giá sản phẩm phải là số >= 0';
        } else {
            data.price = Number(price);
        }
    }
    if (category !== undefined) {
        if (!CATEGORIES.includes(category)) {
            errors.category = 'Danh mục phải là ao, quan, vay hoặc phu-kien';
        } else {
            data.category = category;
        }
    }
    if (stock !== undefined) {
        if (stock === '' || !Number.isInteger(Number(stock)) || Number(stock) < 0) {
            errors.stock = 'Tồn kho phải là số nguyên >= 0';
        } else {
            data.stock = Number(stock);
        }
    }
    if (sizes !== undefined) data.sizes = toArray(sizes);
    if (colors !== undefined) data.colors = toArray(colors);
    if (images !== undefined) data.images = toArray(images);

    if (Object.keys(errors).length > 0) {
        return res.status(400).json({ message: 'Dữ liệu sản phẩm không hợp lệ', errors });
    }

    req.body = data;
    return next();
};

module.exports = {
    validateObjectId,
    validateCreateProduct,
    validateUpdateProduct,
};
