const express = require('express');
const supplierController = require('../controllers/supplierController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  supplierController.getAllSuppliers
);

router.get(
  '/:id',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  supplierController.getSupplierById
);

router.post(
  '/',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  supplierController.createSupplier
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  supplierController.updateSupplier
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRole(['admin', 'manager']),
  supplierController.deleteSupplier
);

module.exports = router;
