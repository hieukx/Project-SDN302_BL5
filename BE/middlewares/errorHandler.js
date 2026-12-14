// middlewares/errorHandler.js — chuyển mọi loại lỗi thành phản hồi JSON có mã HTTP phù hợp
const mongoose = require('mongoose');

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
    // 1. Lỗi validation của Mongoose → 400 kèm lỗi từng field
    if (err instanceof mongoose.Error.ValidationError) {
        const errors = {};
        for (const [field, e] of Object.entries(err.errors)) {
            errors[field] = e.message;
        }
        return res.status(400).json({ message: 'Dữ liệu không hợp lệ', errors });
    }

    // 2. Sai kiểu dữ liệu (ví dụ ObjectId không hợp lệ) → 400
    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({
            message: `Giá trị '${err.value}' không hợp lệ cho trường ${err.path}`,
        });
    }

    // 3. Trùng khóa (unique index, email, _id) → 409
    if (err.code === 11000) {
        const duplicatedField = err.keyValue ? Object.keys(err.keyValue)[0] : null;
        const message =
            duplicatedField === 'email'
                ? 'Email đã được sử dụng'
                : 'Dữ liệu bị trùng khóa';
        return res.status(409).json({ message, keyValue: err.keyValue });
    }

    // 4. JSON gửi lên sai cú pháp → 400
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ message: 'Body không phải JSON hợp lệ' });
    }

    // 5. Lỗi xác thực JWT → 401
    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({ message: 'Token không hợp lệ' });
    }
    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({ message: 'Token đã hết hạn, vui lòng đăng nhập lại' });
    }

    // 6. Lỗi chủ động (ApiError hoặc lỗi có thuộc tính status/statusCode) hoặc lỗi máy chủ 500
    const status = err.status || err.statusCode || 500;
    if (status >= 500) {
        console.error(err);
    }

    return res.status(status).json({
        message: status >= 500 ? 'Lỗi máy chủ' : err.message || 'Yêu cầu không hợp lệ',
        ...(err.errors && { errors: err.errors }),
        ...(err.details && { details: err.details }),
    });
};
