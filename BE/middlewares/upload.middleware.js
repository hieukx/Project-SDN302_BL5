const fs = require('fs');
const path = require('path');
const multer = require('multer');

const UPLOAD_DIR = path.join(__dirname, '..', 'uploads', 'products');
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'];

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        fs.mkdirSync(UPLOAD_DIR, { recursive: true });
        cb(null, UPLOAD_DIR);
    },
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, `product-${Date.now()}${ext}`);
    },
});

const upload = multer({
    storage,
    fileFilter: (req, file, cb) => {
        if (ALLOWED_TYPES.includes(file.mimetype)) return cb(null, true);
        return cb(new Error('Chỉ chấp nhận file ảnh (jpg, jpeg, png, webp, gif)'));
    },
    limits: { fileSize: 5 * 1024 * 1024, files: 5 },
});

const uploadProductImages = (req, res, next) => {
    if (!req.is('multipart/form-data')) return next();

    upload.array('images', 5)(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message || 'Lỗi upload ảnh' });
        }
        return next();
    });
};

module.exports = { uploadProductImages };
