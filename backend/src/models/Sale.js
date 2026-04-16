const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema(
  {
    saleNumber: {
      type: String,
      unique: true,
      required: true,
    },
    staffId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    items: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },
        productName: String,
        quantity: {
          type: Number,
          required: true,
          min: 1,
        },
        unitPrice: {
          type: Number,
          required: true,
          min: 0,
        },
        subtotal: {
          type: Number,
          required: true,
          min: 0,
        },
      },
    ],
    subtotal: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
    tax: {
      type: Number,
      default: 0,
      min: 0,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
    },
    total: {
      type: Number,
      required: true,
      min: 0,
    },
    paymentMethod: {
      type: String,
      enum: ['cash', 'card', 'check', 'online'],
      default: 'cash',
    },
    status: {
      type: String,
      enum: ['completed', 'cancelled', 'pending'],
      default: 'completed',
    },
    notes: {
      type: String,
      default: '',
    },
    invoiceNumber: {
      type: String,
      unique: true,
      sparse: true,
    },
  },
  {
    timestamps: true,
  }
);

const generateSaleNumber = async () => {
  const count = await mongoose.model('Sale').countDocuments();
  const date = new Date();
  const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');

  return `SALE-${dateStr}-${String(count + 1).padStart(5, '0')}`;
};

// Generate the sale number before validation so the required rule passes.
saleSchema.pre('validate', async function (next) {
  if (!this.saleNumber) {
    this.saleNumber = await generateSaleNumber();
  }

  next();
});

module.exports = mongoose.model('Sale', saleSchema);
