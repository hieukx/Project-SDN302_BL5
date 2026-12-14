const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const { requireAuth } = require('../middlewares/auth');
const {
    validateRegister,
    validateLogin,
} = require('../middlewares/validateAuth.middleware');

router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.get('/me', requireAuth, authController.getMe);

module.exports = router;
