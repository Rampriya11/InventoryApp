const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./src/models/User');
const Product = require('./src/models/Product');
const Supplier = require('./src/models/Supplier');
const Sale = require('./src/models/Sale');

const connectDB = async () => {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://localhost:27017/inventory-app';
    await mongoose.connect(uri, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('Connection error:', error);
    process.exit(1);
  }
};

const seedDatabase = async () => {
  try {
    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    await Supplier.deleteMany({});
    await Sale.deleteMany({});

    console.log('Cleared existing data');

    // Create users
    const users = [];
    const userData = [
      {
        name: 'Admin User',
        email: 'admin@inventory.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        name: 'John Manager',
        email: 'manager@inventory.com',
        password: 'Manager@123',
        role: 'manager',
      },
      {
        name: 'Jane Staff',
        email: 'staff1@inventory.com',
        password: 'Staff@123',
        role: 'staff',
      },
      {
        name: 'Bob Staff',
        email: 'staff2@inventory.com',
        password: 'Staff@123',
        role: 'staff',
      },
    ];

    for (const data of userData) {
      const user = new User(data);
      await user.save();
      users.push(user);
    }

    console.log('Created users:', users.length);

    // Create suppliers
    const suppliers = await Supplier.insertMany([
      {
        name: 'Premium Electronics Supplier',
        email: 'sales@premiumelectronics.com',
        phone: '+1-555-0101',
        address: {
          street: '123 Business Ave',
          city: 'New York',
          state: 'NY',
          zipCode: '10001',
          country: 'USA',
        },
        contactPerson: 'John Smith',
        paymentTerms: 'Net 30',
        leadTime: 7,
      },
      {
        name: 'Global Supply Co',
        email: 'contact@globalsupply.com',
        phone: '+1-555-0202',
        address: {
          street: '456 Industrial Pk',
          city: 'Los Angeles',
          state: 'CA',
          zipCode: '90001',
          country: 'USA',
        },
        contactPerson: 'Sarah Johnson',
        paymentTerms: 'Net 45',
        leadTime: 10,
      },
    ]);

    console.log('Created suppliers:', suppliers.length);

    // Create products
    const products = await Product.insertMany([
      {
        name: 'Laptop Pro',
        sku: 'LAPTOP-001',
        description: 'High-performance laptop',
        price: 1299.99,
        cost: 850.00,
        stock: 45,
        minStockLevel: 10,
        category: 'Electronics',
        supplierId: suppliers[0]._id,
        reorderQuantity: 20,
      },
      {
        name: 'Wireless Mouse',
        sku: 'MOUSE-001',
        description: 'Ergonomic wireless mouse',
        price: 29.99,
        cost: 12.00,
        stock: 8,
        minStockLevel: 15,
        category: 'Accessories',
        supplierId: suppliers[0]._id,
        reorderQuantity: 50,
      },
      {
        name: 'USB-C Cable',
        sku: 'CABLE-001',
        description: 'Premium USB-C charging cable',
        price: 19.99,
        cost: 5.00,
        stock: 120,
        minStockLevel: 30,
        category: 'Cables',
        supplierId: suppliers[1]._id,
        reorderQuantity: 100,
      },
      {
        name: 'Monitor 4K',
        sku: 'MONITOR-001',
        description: 'Ultra HD 4K Monitor',
        price: 499.99,
        cost: 300.00,
        stock: 20,
        minStockLevel: 5,
        category: 'Electronics',
        supplierId: suppliers[0]._id,
        reorderQuantity: 10,
      },
      {
        name: 'Keyboard Mechanical',
        sku: 'KEYBOARD-001',
        description: 'RGB Mechanical Keyboard',
        price: 149.99,
        cost: 75.00,
        stock: 3,
        minStockLevel: 8,
        category: 'Accessories',
        supplierId: suppliers[1]._id,
        reorderQuantity: 25,
      },
      {
        name: 'Webcam HD',
        sku: 'WEBCAM-001',
        description: '1080p HD Webcam',
        price: 89.99,
        cost: 40.00,
        stock: 55,
        minStockLevel: 20,
        category: 'Electronics',
        supplierId: suppliers[0]._id,
        reorderQuantity: 30,
      },
    ]);

    console.log('Created products:', products.length);

    // Create sample sales
    const sales = await Sale.insertMany([
      {
        saleNumber: 'SALE-20240115-00001',
        staffId: users[2]._id,
        items: [
          {
            productId: products[0]._id,
            productName: products[0].name,
            quantity: 1,
            unitPrice: products[0].price,
            subtotal: products[0].price,
          },
        ],
        subtotal: products[0].price,
        tax: 0,
        discount: 0,
        total: products[0].price,
        paymentMethod: 'card',
        status: 'completed',
      },
      {
        saleNumber: 'SALE-20240115-00002',
        staffId: users[3]._id,
        items: [
          {
            productId: products[1]._id,
            productName: products[1].name,
            quantity: 2,
            unitPrice: products[1].price,
            subtotal: products[1].price * 2,
          },
          {
            productId: products[2]._id,
            productName: products[2].name,
            quantity: 3,
            unitPrice: products[2].price,
            subtotal: products[2].price * 3,
          },
        ],
        subtotal: products[1].price * 2 + products[2].price * 3,
        tax: 0,
        discount: 10,
        total: products[1].price * 2 + products[2].price * 3 - 10,
        paymentMethod: 'cash',
        status: 'completed',
      },
    ]);

    console.log('Created sales:', sales.length);

    console.log('\n✅ Database seeded successfully!');
    console.log('\nTest Credentials:');
    console.log('Admin - email: admin@inventory.com, password: Admin@123');
    console.log('Manager - email: manager@inventory.com, password: Manager@123');
    console.log('Staff - email: staff1@inventory.com, password: Staff@123');
  } catch (error) {
    console.error('Seeding error:', error);
  } finally {
    await mongoose.connection.close();
    process.exit(0);
  }
};

connectDB().then(() => {
  seedDatabase();
});
