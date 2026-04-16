# Elegance Inventory Management System - Backend API

Complete REST API backend for the Inventory App built with Express.js and MongoDB.

## 📋 Features

✅ **Authentication** - JWT-based authentication with role-based access control  
✅ **Product Management** - Full CRUD operations for products with search & filtering  
✅ **Sales Management** - Create, track, and manage sales with atomicity  
✅ **Stock Management** - Real-time stock tracking, low-stock alerts, and movements  
✅ **Reports** - Comprehensive analytics for sales, stock, and staff performance  
✅ **User Management** - Multi-role support (Admin, Manager, Staff)  
✅ **Supplier Management** - Manage suppliers and their details  
✅ **Error Handling** - Comprehensive error handling with meaningful messages  

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ 
- MongoDB 4.0+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env`:
   ```
   MONGODB_URI=mongodb://localhost:27017/inventory-app
   JWT_SECRET=your_secure_jwt_secret_here
   PORT=5000
   NODE_ENV=development
   ```

4. **Seed the database** (optional, creates test data)
   ```bash
   npm run seed
   ```

5. **Start the server**
   ```bash
   npm run dev
   ```

Server will run on `http://localhost:5000`

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

### Authentication
- `POST /api/auth/login` - Log in user
- `POST /api/auth/register` - Create new user
- `POST /api/auth/logout` - Log out
- `POST /api/auth/refresh` - Refresh token

### Products (Admin)
- `GET /api/products` - Get all products (paginated, searchable)
- `GET /api/products/:id` - Get product by ID
- `POST /api/products` - Create product
- `PUT /api/products/:id` - Update product
- `DELETE /api/products/:id` - Soft delete product
- `GET /api/products/low-stock` - Get low stock products

### Sales (Staff/Manager/Admin)
- `POST /api/sales` - Create sale (with stock atomicity)
- `GET /api/sales` - Get all sales (paginated)
- `GET /api/sales/:id` - Get sale by ID
- `GET /api/sales/:id/invoice` - Get sale invoice
- `PUT /api/sales/:id/cancel` - Cancel sale (restores stock)

### Stock (Manager/Admin)
- `PUT /api/products/:id/stock` - Update product stock
- `GET /api/products/movements` - Get stock movements history
- `GET /api/products/low-stock-alerts` - Get low stock alerts

### Reports (Admin/Manager)
- `GET /api/reports/summary` - Dashboard stats
- `GET /api/reports/sales` - Sales report (date range filtering)
- `GET /api/reports/stock` - Stock report
- `GET /api/reports/sales-by-staff` - Sales by staff member

### Users (Admin)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Suppliers (Admin/Manager)
- `GET /api/suppliers` - Get all suppliers
- `GET /api/suppliers/:id` - Get supplier by ID
- `POST /api/suppliers` - Create supplier
- `PUT /api/suppliers/:id` - Update supplier
- `DELETE /api/suppliers/:id` - Delete supplier

## 🔐 Authentication

All protected routes require a Bearer token in the Authorization header:

```bash
Authorization: Bearer <token>
```

## 👥 User Roles

| Role | Permissions |
|------|-----------|
| **Admin** | Full access - manage users, products, suppliers, view reports |
| **Manager** | Manage stock, view reports, create/manage sales |
| **Staff** | Create sales, view products, view own sales |

## 📊 Error Response Format

```json
{
  "error": "Error message",
  "code": 400
}
```

## 🗄️ Database Models

### User
```typescript
{
  name: string
  email: string (unique)
  password: string (hashed)
  role: 'admin' | 'manager' | 'staff'
  avatar?: string
  isActive: boolean
  lastLogin?: Date
}
```

### Product
```typescript
{
  name: string
  sku: string (unique)
  description: string
  price: number
  cost: number
  stock: number
  minStockLevel: number
  category: string
  supplierId?: ObjectId
  image?: string
  reorderQuantity: number
  isActive: boolean
}
```

### Sale
```typescript
{
  saleNumber: string
  staffId: ObjectId
  items: [{
    productId: ObjectId
    productName: string
    quantity: number
    unitPrice: number
    subtotal: number
  }]
  subtotal: number
  tax: number
  discount: number
  total: number
  paymentMethod: 'cash' | 'card' | 'check' | 'online'
  status: 'completed' | 'cancelled' | 'pending'
  invoiceNumber?: string
  notes: string
}
```

## 📝 Example Requests

### Login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "admin@inventory.com",
  "password": "Admin@123"
}
```

### Create Product
```bash
POST /api/products
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Laptop",
  "sku": "LAPTOP-001",
  "price": 1299.99,
  "cost": 850.00,
  "stock": 50,
  "minStockLevel": 10,
  "category": "Electronics"
}
```

### Create Sale
```bash
POST /api/sales
Authorization: Bearer <token>
Content-Type: application/json

{
  "items": [
    {
      "productId": "507f1f77bcf86cd799439011",
      "quantity": 2
    }
  ],
  "paymentMethod": "card",
  "discount": 50
}
```

### Get Sales Report
```bash
GET /api/reports/sales?dateFrom=2024-01-01&dateTo=2024-12-31
Authorization: Bearer <token>
```

## 🧪 Test Credentials (After Seeding)

```
Admin:   admin@inventory.com / Admin@123
Manager: manager@inventory.com / Manager@123
Staff:   staff1@inventory.com / Staff@123
```

## 🛠️ Available Scripts

```bash
# Development with nodemon
npm run dev

# Production
npm start

# Seed database with test data
npm run seed

# Run tests
npm test
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── config/          # Database configuration
│   ├── controllers/      # Business logic
│   ├── middleware/       # Authentication, error handling
│   ├── models/          # MongoDB schemas
│   ├── routes/          # API endpoints
│   └── utils/           # Helper functions
├── server.js            # Express app setup
├── seed.js              # Database seeding
├── package.json
└── .env                 # Environment variables
```

## 🔄 Key Features

### Stock Atomicity
Sales creation automatically reduces stock and can be rolled back if it fails, preventing overselling.

### Low Stock Alerts
Automatic detection of products below minimum stock level with reorder quantity calculation.

### Role-Based Access Control
Middleware validates user role for each protected endpoint.

### Pagination
All list endpoints support `page` and `limit` query parameters.

### Search & Filtering
Products support text search across name, SKU, and category.

### Soft Deletes
Users, products, and suppliers are soft-deleted (marked inactive) rather than hard-deleted.

## 🚨 Important Notes

1. **Change JWT_SECRET in production** - Update the secret key immediately
2. **MongoDB Connection** - Ensure MongoDB is running before starting the server
3. **CORS Configuration** - Currently allows all origins; restrict in production
4. **Input Validation** - Consider adding express-validator for more robust validation
5. **Rate Limiting** - Add rate limiting middleware in production

## 📞 Support

For backend integration issues:
1. Check the error response code and message
2. Verify your JWT token is valid
3. Ensure your user role has permission for the action
4. Check MongoDB connection status

## 📚 Next Steps

1. Update frontend service layer to use these API endpoints
2. Implement refresh token logic in frontend
3. Add response interceptors for handling 401 errors
4. Deploy to production server

---

**Status:** ✅ Ready for Integration  
**Last Updated:** 2024
