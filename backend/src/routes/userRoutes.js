const express = require('express');
const userController = require('../controllers/userController');
const authenticateToken = require('../middleware/auth');
const authorizeRole = require('../middleware/authorize');

const router = express.Router();

router.get(
  '/',
  authenticateToken,
  authorizeRole(['admin']),
  userController.getAllUsers
);

router.get(
  '/:id',
  authenticateToken,
  userController.getUserById
);

router.post(
  '/',
  authenticateToken,
  authorizeRole(['admin']),
  userController.createUser
);

router.put(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  userController.updateUser
);

router.delete(
  '/:id',
  authenticateToken,
  authorizeRole(['admin']),
  userController.deleteUser
);

module.exports = router;
