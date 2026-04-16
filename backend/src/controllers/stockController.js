const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const mongoose = require('mongoose');

exports.updateStock = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;
    const { stock, notes = '' } = req.body;

    if (typeof stock !== 'number' || stock < 0) {
      return res.status(400).json({
        error: 'stock must be a non-negative number',
        code: 400,
      });
    }

    const product = await Product.findById(id).session(session);

    if (!product) {
      await session.abortTransaction();
      return res.status(404).json({
        error: 'Product not found',
        code: 404,
      });
    }

    const previousStock = product.stock;
    const difference = stock - previousStock;

    if (req.user.role === 'staff' && difference > 0) {
      await session.abortTransaction();
      return res.status(403).json({
        error: 'Staff can only record stock-out reductions',
        code: 403,
      });
    }

    product.stock = stock;
    await product.save({ session });

    const movementType = difference < 0 ? 'out' : difference > 0 ? 'in' : 'adjustment';

    // Log stock movement
    await StockMovement.create(
      [
        {
          productId: product._id,
          type: movementType,
          quantity: Math.abs(difference),
          userId: req.user.id,
          notes: notes || `Stock adjustment from ${previousStock} to ${stock}`,
        },
      ],
      { session }
    );

    await session.commitTransaction();

    res.status(200).json({
      data: product,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

exports.getStockMovements = async (req, res, next) => {
  try {
    const { productId, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (productId) {
      query.productId = productId;
    }

    const movements = await StockMovement.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('productId', 'name sku')
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    const total = await StockMovement.countDocuments(query);

    res.status(200).json({
      data: movements,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getLowStockAlerts = async (req, res, next) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ['$stock', '$minStockLevel'] },
      isActive: true,
    });

    // Calculate reorder needs
    const alerts = products.map((product) => ({
      productId: product._id,
      productName: product.name,
      sku: product.sku,
      currentStock: product.stock,
      minStockLevel: product.minStockLevel,
      reorderQuantity: product.reorderQuantity,
      shortageAmount: product.minStockLevel - product.stock,
    }));

    res.status(200).json({
      data: alerts,
    });
  } catch (error) {
    next(error);
  }
};
