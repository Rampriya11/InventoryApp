const express = require('express');
const saleController = require('../controllers/saleController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

router.post(
  '/',
  authenticateToken,
  authorizeRole(['staff', 'manager', 'admin']),
  saleController.createSale
);

router.get(
  '/',
  authenticateToken,
  saleController.getSales
);

router.get(
  '/:id',
  authenticateToken,
  saleController.getSaleById
);

router.get(
  '/:id/invoice',
  authenticateToken,
  saleController.getSaleInvoice
);

router.put(
  '/:id/cancel',
  authenticateToken,
  authorizeRole(['manager', 'admin']),
  saleController.cancelSale
);

module.exports = router;
