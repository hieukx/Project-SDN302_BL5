const fs = require('fs');
const Product = require('../models/product.model');
const Cart = require('../models/cart.model');

const cleanupUploadedFiles = (files = []) => {
    for (const file of files) {
        if (file && file.path) {
            fs.unlink(file.path, () => {});
        }
    }
};

const getUploadedImagePaths = (files = []) =>
    files.map((file) => `/uploads/products/${file.filename}`);

const getProductById = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }

        return res.status(200).json({
            message: 'Lấy chi tiết sản phẩm thành công',
            data: product,
        });
    } catch (error) {
        return next(error);
    }
};

const createProduct = async (req, res, next) => {
    try {
        const uploadedImages = getUploadedImagePaths(req.files);
        const bodyImages = Array.isArray(req.body.images) ? req.body.images : [];
        const images = [...bodyImages, ...uploadedImages];

        const product = await Product.create({
            ...req.body,
            images,
        });

        return res.status(201).json({
            message: 'Tạo sản phẩm thành công',
            data: product,
        });
    } catch (error) {
        cleanupUploadedFiles(req.files);
        return next(error);
    }
};

const updateProduct = async (req, res, next) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isDeleted: false,
        });

        if (!product) {
            cleanupUploadedFiles(req.files);
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }

        const uploadedImages = getUploadedImagePaths(req.files);
        const updateData = { ...req.body };

        if (uploadedImages.length > 0) {
            const bodyImages = Array.isArray(req.body.images) ? req.body.images : [];
            updateData.images = [...bodyImages, ...uploadedImages];
        }

        Object.assign(product, updateData);
        await product.save();

        return res.status(200).json({
            message: 'Cập nhật sản phẩm thành công',
            data: product,
        });
    } catch (error) {
        cleanupUploadedFiles(req.files);
        return next(error);
    }
};

const deleteProduct = async (req, res, next) => {
    try {
        const product = await Product.findOneAndUpdate(
            { _id: req.params.id, isDeleted: false },
            { isDeleted: true },
            { new: true }
        );

        if (!product) {
            return res.status(404).json({ message: 'Không tìm thấy sản phẩm' });
        }

        await Cart.updateMany({}, { $pull: { items: { product: product._id } } });

        return res.status(200).json({
            message: 'Xóa sản phẩm thành công',
            data: product,
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
};
