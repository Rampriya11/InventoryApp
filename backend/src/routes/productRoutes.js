const express = require('express');
const productController = require('../controllers/productController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

// Public routes (if you want to allow guest viewing)
router.get('/', productController.getProducts);
router.get(
  '/low-stock',
  authenticateToken,
  authorizeRole(['manager', 'admin']),
  productController.getLowStockProducts
);

router.get('/:id', productController.getProductById);

// Protected routes
router.post(
  '/',
  authenticateToken,
  authorizeRole(['admin']),
  productController.createProduct
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  productController.deleteProduct
);

module.exports = router;
