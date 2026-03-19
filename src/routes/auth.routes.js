const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/auth');
const authController = require('../controllers/auth.controller');

router.post('/signup', authController.signup);
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authenticateJWT, authController.me);

module.exports = router;
