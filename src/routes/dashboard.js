const express = require('express');
const { requireAuth } = require('../middlewares/auth');
const { requireRole } = require('../middlewares/roleCheck');
const {
  getSummary,
  getCategoryBreakdown,
  getMonthlyTrends,
  getRecentActivity
} = require('../controllers/dashboardController');

const router = express.Router();

// All dashboard routes require authentication and viewer/analyst/admin role
router.use(requireAuth);
router.use(requireRole('viewer', 'analyst', 'admin'));

router.get('/summary', getSummary);
router.get('/categories', getCategoryBreakdown);
router.get('/trends', getMonthlyTrends);
router.get('/recent', getRecentActivity);

module.exports = router;
