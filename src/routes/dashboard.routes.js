const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/auth');
const dashboardController = require('../controllers/dashboard.controller');

router.get('/stats', authenticateJWT, dashboardController.stats);
router.get('/recent-threats', authenticateJWT, dashboardController.recentThreats);

module.exports = router;
