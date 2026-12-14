const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const { getJwtSecret } = require('../middlewares/auth');

const signToken = (user) =>
    jwt.sign(
        {
            id: user._id,
            role: user.role,
        },
        getJwtSecret(),
        {
            expiresIn: process.env.JWT_EXPIRES_IN || '7d',
        }
    );

const register = async (req, res, next) => {
    try {
        const { name, email, password, phone, address } = req.body;

        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(409).json({ message: 'Email đã được sử dụng' });
        }

        const user = await User.create({
            name,
            email,
            password,
            role: 'user',
            phone: phone || '',
            address: address || '',
        });

        const token = signToken(user);
        const safeUser = user.toJSON();

        return res.status(201).json({
            message: 'Đăng ký tài khoản thành công',
            token,
            user: safeUser,
            data: {
                token,
                user: safeUser,
            },
        });
    } catch (error) {
        return next(error);
    }
};

const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            return res.status(401).json({ message: 'Email hoặc mật khẩu không chính xác' });
        }

        const token = signToken(user);
        const safeUser = user.toJSON();

        return res.status(200).json({
            message: 'Đăng nhập thành công',
            token,
            user: safeUser,
            data: {
                token,
                user: safeUser,
            },
        });
    } catch (error) {
        return next(error);
    }
};

const getMe = async (req, res, next) => {
    try {
        const safeUser = typeof req.user.toJSON === 'function' ? req.user.toJSON() : req.user;

        return res.status(200).json({
            message: 'Lấy thông tin người dùng thành công',
            user: safeUser,
            data: safeUser,
        });
    } catch (error) {
        return next(error);
    }
};

module.exports = {
    register,
    login,
    getMe,
};
