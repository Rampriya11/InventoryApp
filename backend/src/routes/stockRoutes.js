const express = require('express');
const stockController = require('../controllers/stockController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

router.put(
  '/:id/stock',
  authenticateToken,
  authorizeRole(['staff', 'manager', 'admin']),
  stockController.updateStock
);

router.get(
  '/movements',
  authenticateToken,
  stockController.getStockMovements
);

router.get(
  '/low-stock-alerts',
  authenticateToken,
  authorizeRole(['manager', 'admin']),
  stockController.getLowStockAlerts
);

module.exports = router;
