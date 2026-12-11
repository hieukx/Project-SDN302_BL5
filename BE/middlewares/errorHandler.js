// middlewares/errorHandler.js — chuyển mọi loại lỗi thành phản hồi JSON có mã HTTP phù hợp
const mongoose = require("mongoose");

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {

    // 1. Lỗi validation của Mongoose → 400 kèm lỗi từng field
    if (err instanceof mongoose.Error.ValidationError) {
        const errors = {};
        for (const [field, e] of Object.entries(err.errors)) errors[field] = e.message;
        return res.status(400).json({ message: "Dữ liệu không hợp lệ", errors });
    }

    // 2. Sai kiểu dữ liệu (ví dụ namSinh = "abc") → 400
    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: `Giá trị '${err.value}' không hợp lệ cho trường ${err.path}` });
    }

    // 3. Trùng khóa (unique index, _id) → 409
    if (err.code === 11000) {
        return res.status(409).json({ message: "Dữ liệu bị trùng khóa", keyValue: err.keyValue });
    }

    // 4. JSON gửi lên sai cú pháp
    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Body không phải JSON hợp lệ" });
    }

    // 5. Lỗi chủ động (ApiError hoặc lỗi có thuộc tính status, ví dụ từ middleware của model)
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({
        message: status >= 500 ? err.message: "Lỗi máy chủ" ,
        ...(err.details && { details: err.details })
    });
};
