const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const requireAdmin = require('./role');

const getJwtSecret = () => process.env.JWT_SECRET || 'sdn302_bl5_default_jwt_secret';

const requireAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization || req.headers.Authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục' });
        }

        const token = authHeader.split(' ')[1]?.trim();
        if (!token) {
            return res.status(401).json({ message: 'Token xác thực không được để trống' });
        }

        const decoded = jwt.verify(token, getJwtSecret());
        const userId = decoded.id || decoded._id;

        const user = await User.findById(userId).select('-password');
        if (!user) {
            return res.status(401).json({ message: 'Tài khoản không tồn tại hoặc đã bị xóa' });
        }

        req.user = user;
        return next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ message: 'Token đã hết hạn, vui lòng đăng nhập lại' });
        }
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ message: 'Token không hợp lệ' });
        }
        return next(error);
    }
};

requireAuth.requireAuth = requireAuth;
requireAuth.verifyToken = requireAuth;
requireAuth.protect = requireAuth;
requireAuth.requireAdmin = requireAdmin;
requireAuth.checkAdmin = requireAdmin;
requireAuth.getJwtSecret = getJwtSecret;

module.exports = requireAuth;
