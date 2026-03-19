const express = require('express');
const router = express.Router();
const { authenticateJWT } = require('../middlewares/auth');
const reportsController = require('../controllers/reports.controller');

router.get('/', authenticateJWT, reportsController.getReports);

module.exports = router;
