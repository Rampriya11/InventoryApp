const Supplier = require('../models/Supplier');

exports.getAllSuppliers = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const suppliers = await Supplier.find({ isActive: true })
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Supplier.countDocuments({ isActive: true });

    res.status(200).json({
      data: suppliers,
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

exports.getSupplierById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        error: 'Supplier not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

exports.createSupplier = async (req, res, next) => {
  try {
    const { name, email, phone, address, contactPerson, paymentTerms, leadTime } = req.body;

    if (!name || !email || !phone) {
      return res.status(400).json({
        error: 'name, email, and phone are required',
        code: 400,
      });
    }

    const supplier = new Supplier({
      name,
      email,
      phone,
      address: address || {},
      contactPerson,
      paymentTerms: paymentTerms || 'Net 30',
      leadTime: leadTime || 7,
    });

    await supplier.save();

    res.status(201).json({
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;

    const supplier = await Supplier.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!supplier) {
      return res.status(404).json({
        error: 'Supplier not found',
        code: 404,
      });
    }

    res.status(200).json({
      data: supplier,
    });
  } catch (error) {
    next(error);
  }
};

exports.deleteSupplier = async (req, res, next) => {
  try {
    const { id } = req.params;

    const supplier = await Supplier.findById(id);

    if (!supplier) {
      return res.status(404).json({
        error: 'Supplier not found',
        code: 404,
      });
    }

    // Soft delete
    supplier.isActive = false;
    await supplier.save();

    res.status(200).json({
      message: 'Supplier deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
