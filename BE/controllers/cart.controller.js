const Cart = require('../models/cart.model');
const Product = require('../models/product.model');

const productDetails = {
    path: 'items.product',
    match: { isDeleted: { $ne: true } },
    select: 'name price images sizes colors stock',
};

const cartError = (status, message) => Object.assign(new Error(message), { status });

async function sendCart(res, cart, status = 200) {
    if (cart) await cart.populate(productDetails);
    return res.status(status).json({ data: { items: cart?.items ?? [] } });
}

async function getCart(req, res) {
    const cart = await Cart.findOne({ user: req.user._id });
    return sendCart(res, cart);
}

async function validateAvailability(cart, productId, size, color, quantity, currentQuantity = 0) {
    const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true } });
    if (!product) throw cartError(404, 'Sản phẩm không còn được bán.');

    const validSize = product.sizes.length ? product.sizes.includes(size) : size === '';
    const validColor = product.colors.length ? product.colors.includes(color) : color === '';
    if (!validSize || !validColor) {
        throw cartError(400, 'Vui lòng chọn size và màu còn được bán.');
    }

    const quantityInCart = cart.items.reduce(
        (total, item) => item.product.equals(productId) ? total + item.quantity : total,
        0
    );
    if (quantityInCart - currentQuantity + quantity > product.stock) {
        throw cartError(409, `Giỏ hàng vượt quá tồn kho của "${product.name}" (${product.stock} sản phẩm).`);
    }
}

// Recheck the stock and item quantities if another request saved the cart first.
async function changeCart(user, change, allowCreate = false) {
    if (allowCreate) await Cart.init();

    for (let attempt = 0; attempt < 5; attempt += 1) {
        const existing = await Cart.findOne({ user });
        if (!existing && !allowCreate) {
            throw cartError(404, 'Không tìm thấy sản phẩm trong giỏ hàng.');
        }

        const cart = existing ?? new Cart({ user });
        await change(cart);

        if (cart.isNew) {
            try {
                return await cart.save();
            } catch (error) {
                if (error.code !== 11000 || !error.keyPattern?.user) throw error;
                continue;
            }
        }

        const updated = await Cart.findOneAndUpdate(
            { _id: cart._id, __v: cart.__v ?? { $exists: false } },
            { $set: { items: cart.items }, $inc: { __v: 1 } },
            { returnDocument: 'after', runValidators: true }
        );
        if (updated) return updated;
    }

    throw cartError(409, 'Giỏ hàng vừa được cập nhật. Vui lòng tải lại và thử lại.');
}

async function addItem(req, res) {
    const { productId, size, color, quantity } = req.body;
    const cart = await changeCart(req.user._id, async (current) => {
        await validateAvailability(current, productId, size, color, quantity);

        const item = current.items.find(
            (line) => line.product.equals(productId) && line.size === size && line.color === color
        );
        if (item) {
            item.quantity += quantity;
        } else {
            current.items.push({ product: productId, size, color, quantity });
        }
    }, true);
    return sendCart(res, cart, 201);
}

async function updateItem(req, res) {
    const { quantity } = req.body;
    const cart = await changeCart(req.user._id, async (current) => {
        const item = current.items.id(req.params.itemId);
        if (!item) throw cartError(404, 'Không tìm thấy sản phẩm trong giỏ hàng.');

        if (quantity > item.quantity) {
            await validateAvailability(
                current, item.product, item.size, item.color, quantity, item.quantity
            );
        }
        item.quantity = quantity;
    });
    return sendCart(res, cart);
}

async function deleteItem(req, res) {
    const cart = await changeCart(req.user._id, (current) => {
        const item = current.items.id(req.params.itemId);
        if (!item) throw cartError(404, 'Không tìm thấy sản phẩm trong giỏ hàng.');
        item.deleteOne();
    });
    return sendCart(res, cart);
}

module.exports = { getCart, addItem, updateItem, deleteItem };
