const authorizeRoles = (...allowedRoles) => (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục' });
    }
    if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({ message: 'Bạn không có quyền thực hiện thao tác này' });
    }
    return next();
};

const requireAdmin = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ message: 'Vui lòng đăng nhập để tiếp tục' });
    }
    if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Chỉ admin mới có quyền thực hiện thao tác này' });
    }
    return next();
};

requireAdmin.requireAdmin = requireAdmin;
requireAdmin.checkAdmin = requireAdmin;
requireAdmin.isAdmin = requireAdmin;
requireAdmin.authorizeRoles = authorizeRoles;

module.exports = requireAdmin;
