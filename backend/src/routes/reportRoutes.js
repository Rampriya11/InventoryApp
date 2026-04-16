const express = require('express');
const reportController = require('../controllers/reportController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

router.get(
  '/summary',
  authenticateToken,
  reportController.getSummary
);

router.get(
  '/sales',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  reportController.getSalesReport
);

router.get(
  '/stock',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  reportController.getStockReport
);

router.get(
  '/sales-by-staff',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  reportController.getSalesByStaff
);

module.exports = router;
