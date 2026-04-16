const Product = require('../models/Product');

exports.getProducts = async (req, res, next) => {
  try {
    const { search, category, page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    let query = { isActive: true };

    if (search) {
      query.$text = { $search: search };
    }

    if (category) {
      query.category = category;
    }

    const products = await Product.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .populate('supplierId', 'name email');

    const total = await Product.countDocuments(query);

    res.status(200).json({
      data: products,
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

exports.getProductById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id).populate('supplierId');

    if (!product) {
      return res.status(404).json({
        error: 'Product not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const { name, sku, description, price, cost, stock, minStockLevel, category, supplierId } = req.body;

    if (!name || !sku || price === undefined || stock === undefined || !category) {
      return res.status(400).json({
        error: 'name, sku, price, stock, and category are required',
        code: 400,
      });
    }

    const product = new Product({
      name,
      sku,
      description,
      price,
      cost: cost || 0,
      stock,
      minStockLevel: minStockLevel || 10,
      category,
      supplierId: supplierId || null,
    });

    await product.save();

    res.status(201).json({
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    // Don't allow direct stock updates through this endpoint
    if (updateData.stock !== undefined) {
      return res.status(400).json({
        error: 'Use the stock update endpoint for stock changes',
        code: 400,
      });
    }

    const product = await Product.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });

    if (!product) {
      return res.status(404).json({
        error: 'Product not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: product,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        error: 'Product not found',
        code: 404,
      });
    }

    // Soft delete - mark as inactive
    product.isActive = false;
    await product.save();

    res.status(200).json({
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getLowStockProducts = async (req, res, next) => {
  try {
    const products = await Product.find({
      $expr: { $lte: ['$stock', '$minStockLevel'] },
      isActive: true,
    }).populate('supplierId', 'name email');

    res.status(200).json({
      data: products,
    });
  } catch (error) {
    next(error);
  }
};
