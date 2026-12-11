// middlewares/notFound.js — route không tồn tại
module.exports = (req, res) => {
    res.status(404).json({ message: `Không có route ${req.method} ${req.originalUrl}` });
};
