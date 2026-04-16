const Sale = require('../models/Sale');
const Product = require('../models/Product');
const StockMovement = require('../models/StockMovement');
const mongoose = require('mongoose');

exports.createSale = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { items, paymentMethod = 'cash', notes = '', discount = 0 } = req.body;
    const staffId = req.user.id;

    if (!items || items.length === 0) {
      return res.status(400).json({
        error: 'Items array is required and cannot be empty',
        code: 400,
      });
    }

    // Fetch products and calculate totals
    const productIds = items.map((item) => item.productId);
    const products = await Product.find({ _id: { $in: productIds } }).session(session);

    let subtotal = 0;
    const processedItems = [];

    for (const item of items) {
      const product = products.find((p) => p._id.toString() === item.productId);

      if (!product) {
        await session.abortTransaction();
        return res.status(404).json({
          error: `Product ${item.productId} not found`,
          code: 404,
        });
      }

      // Check stock availability
      if (product.stock < item.quantity) {
        await session.abortTransaction();
        return res.status(400).json({
          error: `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          code: 400,
        });
      }

      const itemSubtotal = item.quantity * product.price;
      subtotal += itemSubtotal;

      processedItems.push({
        productId: product._id,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: product.price,
        subtotal: itemSubtotal,
      });

      // Reduce stock
      product.stock -= item.quantity;
      await product.save({ session });

      // Log stock movement
      await StockMovement.create(
        [
          {
            productId: product._id,
            type: 'out',
            quantity: item.quantity,
            userId: staffId,
            notes: `Sale transaction`,
          },
        ],
        { session }
      );
    }

    // Calculate totals
    const tax = 0; // You can add tax calculation logic here
    const total = subtotal - discount + tax;

    // Create sale
    const sale = new Sale({
      staffId,
      items: processedItems,
      subtotal,
      tax,
      discount,
      total,
      paymentMethod,
      notes,
    });

    await sale.save({ session });

    await session.commitTransaction();

    res.status(201).json({
      data: sale,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};

exports.getSales = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    let query = {};
    if (status) {
      query.status = status;
    }

    const sales = await Sale.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('staffId', 'name email')
      .populate('items.productId', 'name sku')
      .sort({ createdAt: -1 });

    const total = await Sale.countDocuments(query);

    res.status(200).json({
      data: sales,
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

exports.getSaleById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sale = await Sale.findById(id)
      .populate('staffId', 'name email')
      .populate('items.productId');

    if (!sale) {
      return res.status(404).json({
        error: 'Sale not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: sale,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSaleInvoice = async (req, res, next) => {
  try {
    const { id } = req.params;

    const sale = await Sale.findById(id)
      .populate('staffId', 'name email')
      .populate('items.productId', 'name sku price');

    if (!sale) {
      return res.status(404).json({
        error: 'Sale not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: sale,
      invoice: {
        invoiceNumber: sale.invoiceNumber || `INV-${sale._id}`,
        date: sale.createdAt,
        staff: sale.staffId,
        items: sale.items,
        subtotal: sale.subtotal,
        tax: sale.tax,
        discount: sale.discount,
        total: sale.total,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.cancelSale = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { id } = req.params;

    const sale = await Sale.findById(id).session(session);

    if (!sale) {
      await session.abortTransaction();
      return res.status(404).json({
        error: 'Sale not found',
        code: 404,
      });
    }

    if (sale.status === 'cancelled') {
      await session.abortTransaction();
      return res.status(400).json({
        error: 'Sale is already cancelled',
        code: 400,
      });
    }

    // Restore stock
    for (const item of sale.items) {
      const product = await Product.findById(item.productId).session(session);
      product.stock += item.quantity;
      await product.save({ session });

      // Log stock movement
      await StockMovement.create(
        [
          {
            productId: product._id,
            type: 'in',
            quantity: item.quantity,
            userId: req.user.id,
            notes: `Sale ${sale._id} cancelled`,
          },
        ],
        { session }
      );
    }

    sale.status = 'cancelled';
    await sale.save({ session });

    await session.commitTransaction();

    res.status(200).json({
      data: sale,
    });
  } catch (error) {
    await session.abortTransaction();
    next(error);
  } finally {
    session.endSession();
  }
};
