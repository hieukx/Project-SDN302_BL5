const Product = require('../models/product.model');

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

module.exports = {
    getProductById,
};
