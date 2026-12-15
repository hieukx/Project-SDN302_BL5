const fs = require("fs");
const Product = require("../models/product.model");
const Cart = require("../models/cart.model");
const mongoose = require("mongoose");

const cleanupUploadedFiles = (files = []) => {
  for (const file of files) {
    if (file && file.path) {
      fs.unlink(file.path, () => {});
    }
  }
};

const getUploadedImagePaths = (files = []) =>
  files.map((file) => `/uploads/products/${file.filename}`);

const getProduct = async (req, res, next) => {
  try {
    const {
      category,
      size,
      minPrice,
      maxPrice,
      keyword,
      sort,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = { isDeleted: { $ne: true } };

    if (category) {
      filter.category = category;
    }

    if (size) {
      const sizeList = size.split(",").map((s) => s.trim());
      filter.sizes = { $in: sizeList };
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.price = {};
      if (minPrice !== undefined && minPrice !== "") {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== "") {
        filter.price.$lte = Number(maxPrice);
      }
    }

    if (keyword && keyword.trim() !== "") {
      const escapedKeyword = keyword
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(escapedKeyword, "i");
      filter.$or = [{ name: regex }, { description: regex }];
    }

    let sortOption = { _id: -1 };
    switch (sort) {
      case "price_asc":
        sortOption = { price: 1 };
        break;
      case "price_desc":
        sortOption = { price: -1 };
        break;
      case "newest":
        sortOption = { _id: -1 };
        break;
      case "oldest":
        sortOption = { _id: 1 };
        break;
      default:
        break;
    }

    const pageNumber = Math.max(1, parseInt(page, 10) || 1);
    const limitNumber = Math.max(1, parseInt(limit, 10) || 10);
    const skip = (pageNumber - 1) * limitNumber;

    const [products, totalItems] = await Promise.all([
      Product.find(filter).sort(sortOption).skip(skip).limit(limitNumber),
      Product.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limitNumber);

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        currentPage: pageNumber,
        limit: limitNumber,
        totalItems,
        totalPages,
        hasNextPage: pageNumber < totalPages,
        hasPrevPage: pageNumber > 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

const getProductById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "ID sản phẩm không hợp lệ" });
    }

    const product = await Product.findOne({
      _id: req.params.id,
      isDeleted: { $ne: true },
    });

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    return res.status(200).json({
      message: "Lấy chi tiết sản phẩm thành công",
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
      message: "Tạo sản phẩm thành công",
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
      isDeleted: { $ne: true },
    });

    if (!product) {
      cleanupUploadedFiles(req.files);
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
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
      message: "Cập nhật sản phẩm thành công",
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
      { new: true },
    );

    if (!product) {
      return res.status(404).json({ message: "Không tìm thấy sản phẩm" });
    }

    await Cart.updateMany(
      { "items.product": product._id },
      { $pull: { items: { product: product._id } }, $inc: { __v: 1 } },
    );

    return res.status(200).json({
      message: "Xóa sản phẩm thành công",
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProduct,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
