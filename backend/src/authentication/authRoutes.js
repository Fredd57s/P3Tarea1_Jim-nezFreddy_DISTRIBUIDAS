const express = require('express');
const { loginGoogle, logout } = require('../controllers/authController');
const { verifyToken } = require('../security/authMiddleware');
const logger = require('../logs/logger');

const router = express.Router();

router.post('/google', (req, res, next) => {
    logger.info('LOGIN_ATTEMPT', { path: '/api/auth/google' });
    next();
}, loginGoogle);

router.post('/logout', verifyToken, (req, res, next) => {
    logger.info('LOGOUT', { user: req.user.id });
    next();
}, logout);

module.exports = router;