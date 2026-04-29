const express = require('express');
const router = express.Router();
const AnalyticsController = require('../controllers/analyticsController');
const { auth, adminOnly } = require('../middleware/auth');

router.get('/dashboard', auth, adminOnly, AnalyticsController.getDashboard);
router.get('/charts', auth, adminOnly, AnalyticsController.getCharts);
router.post('/track', AnalyticsController.trackEvent);

module.exports = router;
