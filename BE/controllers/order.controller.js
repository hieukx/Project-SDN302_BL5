const Order = require('../models/order.model');
const Cart = require('../models/cart.model');
const Product = require('../models/product.model');

const VALID_ORDER_STATUSES = ['pending', 'shipping', 'completed', 'cancelled'];

const ALLOWED_STATUS_TRANSITIONS = {
    pending: ['shipping', 'cancelled'],
    shipping: ['completed', 'cancelled'],
    completed: [],
    cancelled: [],
};


const parsePagination = (query = {}) => {
    if (query.page === undefined && query.limit === undefined) {
        return null;
    }
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit, 10) || 10));
    return { page, limit, skip: (page - 1) * limit };
};

/**
 * Group item quantities by product ID so duplicate products (different size/color)
 * are checked and updated atomically against total product stock.
 */


const aggregateQuantitiesByProduct = (items) => {
    const qtyByProduct = new Map();
    for (const item of items) {
        const productId = String(item.product);
        qtyByProduct.set(productId, (qtyByProduct.get(productId) || 0) + item.quantity);
    }
    return qtyByProduct;
};

const rollbackStock = async (decremented) => {
    for (const { productId, quantity } of decremented) {
        await Product.updateOne({ _id: productId }, { $inc: { stock: quantity } });
    }
};

const createOrder = async (req, res, next) => {
    const decremented = [];
    try {
        const userId = req.user._id || req.user.id;
        const { shippingAddress, phone } = req.body;

        const cart = await Cart.findOne({ user: userId });
        if (!cart || cart.items.length === 0) {
            return res.status(400).json({ message: 'Giỏ hàng đang trống' });
        }

        const productIds = [...new Set(cart.items.map((item) => String(item.product)))];
        const products = await Product.find({
            _id: { $in: productIds },
            isDeleted: { $ne: true },
        });
        const productMap = new Map(products.map((p) => [String(p._id), p]));

        for (const item of cart.items) {
            const product = productMap.get(String(item.product));
            if (!product) {
                return res.status(400).json({
                    message: 'Một số sản phẩm trong giỏ hàng không còn tồn tại',
                });
            }
            if (product.sizes.length > 0 && item.size && !product.sizes.includes(item.size)) {
                return res.status(400).json({
                    message: `Size '${item.size}' của sản phẩm '${product.name}' không hợp lệ`,
                });
            }
            if (product.colors.length > 0 && item.color && !product.colors.includes(item.color)) {
                return res.status(400).json({
                    message: `Màu '${item.color}' của sản phẩm '${product.name}' không hợp lệ`,
                });
            }
        }

        const qtyByProduct = aggregateQuantitiesByProduct(cart.items);
        for (const [productId, totalQty] of qtyByProduct.entries()) {
            const updated = await Product.findOneAndUpdate(
                { _id: productId, isDeleted: { $ne: true }, stock: { $gte: totalQty } },
                { $inc: { stock: -totalQty } },
                { new: true }
            );
            if (!updated) {
                await rollbackStock(decremented);
                const product = productMap.get(productId);
                return res.status(400).json({
                    message: `Sản phẩm '${product ? product.name : productId}' không đủ tồn kho`,
                });
            }
            decremented.push({ productId, quantity: totalQty });
        }

        const orderItems = cart.items.map((item) => {
            const product = productMap.get(String(item.product));
            return {
                product: product._id,
                name: product.name,
                price: product.price,
                image: Array.isArray(product.images) && product.images.length > 0 ? product.images[0] : '',
                size: item.size || '',
                color: item.color || '',
                quantity: item.quantity,
            };
        });

        const totalPrice = orderItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
        );

        const order = await Order.create({
            user: userId,
            items: orderItems,
            totalPrice,
            shippingAddress,
            phone,
            status: 'pending',
        });

        cart.items = [];
        await cart.save();

        return res.status(201).json({
            message: 'Đặt hàng thành công',
            data: order,
        });
    } catch (error) {
        if (decremented.length > 0) {
            await rollbackStock(decremented).catch(() => { });
        }
        return next(error);
    }
};

const getMyOrders = async (req, res, next) => {
    try {
        const userId = req.user._id || req.user.id;
        const filter = { user: userId };
        const paging = parsePagination(req.query);

        if (!paging) {
            const orders = await Order.find(filter).sort({ createdAt: -1 });
            return res.status(200).json({
                message: 'Lấy danh sách đơn hàng của bạn thành công',
                data: orders,
            });
        }

        const [orders, total] = await Promise.all([
            Order.find(filter).sort({ createdAt: -1 }).skip(paging.skip).limit(paging.limit),
            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            message: 'Lấy danh sách đơn hàng của bạn thành công',
            data: orders,
            pagination: {
                page: paging.page,
                limit: paging.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / paging.limit)),
            },
        });
    } catch (error) {
        return next(error);
    }
};

const getAllOrders = async (req, res, next) => {
    try {
        const filter = {};
        if (req.query.status) {
            if (!VALID_ORDER_STATUSES.includes(req.query.status)) {
                return res.status(400).json({
                    message: `Trạng thái lọc phải thuộc: ${VALID_ORDER_STATUSES.join(', ')}`,
                });
            }
            filter.status = req.query.status;
        }

        const paging = parsePagination(req.query);
        if (!paging) {
            const orders = await Order.find(filter)
                .populate('user', 'name email phone')
                .sort({ createdAt: -1 });

            return res.status(200).json({
                message: 'Lấy danh sách tất cả đơn hàng thành công',
                data: orders,
            });
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate('user', 'name email phone')
                .sort({ createdAt: -1 })
                .skip(paging.skip)
                .limit(paging.limit),
            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            message: 'Lấy danh sách tất cả đơn hàng thành công',
            data: orders,
            pagination: {
                page: paging.page,
                limit: paging.limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / paging.limit)),
            },
        });
    } catch (error) {
        return next(error);
    }
};

const updateOrderStatus = async (req, res, next) => {
    try {
        const { status: nextStatus } = req.body;
        const order = await Order.findById(req.params.id);

        if (!order) {
            return res.status(404).json({ message: 'Không tìm thấy đơn hàng' });
        }

        if (order.status === nextStatus) {
            return res.status(400).json({ message: `Đơn hàng đã ở trạng thái '${nextStatus}'` });
        }

        const allowedNext = ALLOWED_STATUS_TRANSITIONS[order.status] || [];
        if (!allowedNext.includes(nextStatus)) {
            return res.status(400).json({
                message: `Không thể chuyển trạng thái từ '${order.status}' sang '${nextStatus}'`,
            });
        }

        const updatedOrder = await Order.findOneAndUpdate(
            { _id: req.params.id, status: order.status },
            { $set: { status: nextStatus } },
            { new: true }
        );

        if (!updatedOrder) {
            return res.status(409).json({
                message: 'Trạng thái đơn hàng vừa được thay đổi, vui lòng thử lại',
            });
        }

        if (nextStatus === 'cancelled') {
            const qtyByProduct = aggregateQuantitiesByProduct(updatedOrder.items);
            await Promise.all(
                Array.from(qtyByProduct.entries()).map(([productId, quantity]) =>
                    Product.updateOne({ _id: productId }, { $inc: { stock: quantity } })
                )
            );
        }

        return res.status(200).json({
            message: 'Cập nhật trạng thái đơn hàng thành công',
            data: updatedOrder,
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    createOrder,
    getMyOrders,
    getAllOrders,
    updateOrderStatus,
};

