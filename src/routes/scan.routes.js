const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/auth');
const { scanLimiter } = require('../middlewares/rateLimiter');
const scanController = require('../controllers/scan.controller');

router.post('/url', authenticateJWT, scanLimiter, scanController.scanUrl);
router.post('/email', authenticateJWT, scanLimiter, scanController.scanEmail);

module.exports = router;
