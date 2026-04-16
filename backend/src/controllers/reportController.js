const Sale = require('../models/Sale');
const Product = require('../models/Product');
const User = require('../models/User');

exports.getSummary = async (req, res, next) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.countDocuments({
      $expr: { $lte: ['$stock', '$minStockLevel'] },
      isActive: true,
    });

    const totalSales = await Sale.countDocuments({ status: 'completed' });

    const salesData = await Sale.aggregate([
      { $match: { status: 'completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
        },
      },
    ]);

    const stats = {
      totalProducts,
      lowStockProducts,
      totalSales,
      totalRevenue: salesData[0]?.totalRevenue || 0,
      avgOrderValue: salesData[0]?.avgOrderValue || 0,
    };

    res.status(200).json({
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

exports.getSalesReport = async (req, res, next) => {
  try {
    const { dateFrom, dateTo } = req.query;
    let query = { status: 'completed' };

    if (dateFrom && dateTo) {
      query.createdAt = {
        $gte: new Date(dateFrom),
        $lte: new Date(dateTo),
      };
    }

    const sales = await Sale.find(query)
      .populate('staffId', 'name email')
      .populate('items.productId', 'name category')
      .sort({ createdAt: -1 });

    const summary = await Sale.aggregate([
      { $match: query },
      {
        $group: {
          _id: null,
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
          minOrder: { $min: '$total' },
          maxOrder: { $max: '$total' },
        },
      },
    ]);

    res.status(200).json({
      data: sales,
      summary: summary[0] || { totalSales: 0, totalRevenue: 0 },
    });
  } catch (error) {
    next(error);
  }
};

exports.getStockReport = async (req, res, next) => {
  try {
    const { lowOnly = false } = req.query;
    let query = { isActive: true };

    if (lowOnly === 'true') {
      query.$expr = { $lte: ['$stock', '$minStockLevel'] };
    }

    const products = await Product.find(query)
      .select('name sku stock minStockLevel price cost category')
      .sort({ stock: 1 });

    const totalInventoryValue = products.reduce(
      (sum, product) => sum + product.stock * product.price,
      0
    );

    res.status(200).json({
      data: products,
      summary: {
        totalItems: products.length,
        totalUnits: products.reduce((sum, p) => sum + p.stock, 0),
        inventoryValue: totalInventoryValue,
      },
    });
  } catch (error) {
    next(error);
  }
};

exports.getSalesByStaff = async (req, res, next) => {
  try {
    const { dateFrom, dateTo } = req.query;
    let query = { status: 'completed' };

    if (dateFrom && dateTo) {
      query.createdAt = {
        $gte: new Date(dateFrom),
        $lte: new Date(dateTo),
      };
    }

    const salesByStaff = await Sale.aggregate([
      { $match: query },
      {
        $group: {
          _id: '$staffId',
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$total' },
          avgOrderValue: { $avg: '$total' },
        },
      },
      { $sort: { totalRevenue: -1 } },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'staffInfo',
        },
      },
    ]);

    res.status(200).json({
      data: salesByStaff,
    });
  } catch (error) {
    next(error);
  }
};
