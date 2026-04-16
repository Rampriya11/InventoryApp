// ============================================
// ELEGANCE INVENTORY MANAGEMENT SYSTEM
// Updated with 10 New Features
// ============================================

export type Role = 'admin' | 'manager' | 'staff';

export interface User {
    id: string;
    name: string;
    email: string;
    role: Role;
    avatar?: string;       // Profile picture URL for admin profile page (Feature #6)
    phone?: string;        // Contact number for admin profile (Feature #6)
}

// Feature #5 & #8 - Product Categories System  
export interface Category {
    id: string;
    name: string;          
    description?: string;  // Optional description 
}

// Feature#7 Supplier Management by Manager  
export interface Supplier {    
    id: string;
    name: string;
    email: string;
    contactNumber: string;
    address: string;
    suppliedCategories: string[];
}

// Feature#9 Order and Invoice System  
export type OrderStatus = 'pending' | 'ordered' | 'delivered';

export interface PurchaseOrder {    
    id: string;
    date: string;
    supplierId: string;
    items: any[];
    totalAmount: number;
    status: OrderStatus;
    lowStockDetected: boolean;
    createdAt: string;
}  

// Feature#10 Automatic Supplier Email - Invoice tracking 
export type InvoiceStatus = 'draft' | 'sent' | 'delivered';

export interface Invoice{    
    id: string;
    supplierId: string;
    items: any[];
    totalAmount: number;
    status: InvoiceStatus;
    sentToEmail: string;
    createdAt: string;
    invoiceNumber: string;   
}  

// Product Interface updated to support category assignment (Features#5,#8) 
export interface Product{    
    id: string;
    name: string;
    sku: string;
    price: number;
    stock: number;
    category: string;
    supplier: string;
    supplierId?: string;
    image?: string;
    minStockLevel: number;
    categoryId?: string;
    categoryName?: string;
    description?: string;
    cost?: number;
}

export interface Sale{ 
    id: string;
    date: string;
    items: any[];
    total: number;
    staffId: string;
}

// Test Users with enhanced profiles (Feature#6 AdminProfile) 
export const MOCK_USERS: User[] = [
    { id: '1', name: 'Admin User', email: 'admin@inventory.com', role: 'admin' },
    { id: '2', name: 'Manager User', email: 'manager@inventory.com', role: 'manager' },
    { id: '3', name: 'Staff User', email: 'staff1@inventory.com', role: 'staff' }
];

// Clothing-based categories as per requirements (Features#5,#8) 
export const MOCK_CATEGORIES: Category[] = [
    { id: 'C001', name: 'Shirts', description: 'All types of shirts' },
    { id: 'C002', name: 'Pants', description: 'Trousers, jeans, shorts' },
    { id: 'C003', name: 'Dresses', description: 'Dresses for all occasions' },
    { id: 'C004', name: 'Accessories', description: 'Belts, hats, scarves, jewelry' }
];

// Suppliers list (Feature#7 Supplier Management by Manager)
export const MOCK_SUPPLIERS: Supplier[] = [
    {
        id: 'S001',
        name: 'Fashion Wholesale Co',
        email: 'supplier1@elegance.com',
        contactNumber: '+1234567890',
        address: '123 Fashion St, New York, NY',
        suppliedCategories: ['Shirts', 'Pants']
    },
    {
        id: 'S002',
        name: 'Textile Imports Ltd',
        email: 'supplier2@elegance.com',
        contactNumber: '+19876543210',
        address: '456 Textile Ave, Los Angeles, CA',
        suppliedCategories: ['Dresses', 'Accessories']
    }
];

// Products updated with clothing categories instead of electronics/furniture etc.
export const MOCK_PRODUCTS: Product[] = [
    {
        id: 'P001',
        name: 'Summer Shirt',
        sku: 'SHRT001',
        price: 45.99,
        stock: 25,
        category: 'Shirts',
        supplier: 'Fashion Wholesale Co',
        image: '',
        minStockLevel: 10
    },
    {
        id: 'P002',
        name: 'Denim Pants',
        sku: 'DNM002',
        price: 59.99,
        stock: 18,
        category: 'Pants',
        supplier: 'Textile Imports Ltd',
        minStockLevel: 8
    },
    {
        id: 'P003',
        name: 'Floral Dress',
        sku: 'DRS003',
        price: 89.99,
        stock: 12,
        category: 'Dresses',
        supplier: 'Textile Imports Ltd',
        minStockLevel: 6
    },
    {
        id: 'P004',
        name: 'Leather Belt',
        sku: 'BLT004',
        price: 19.99,
        stock: 30,
        category: 'Accessories',
        supplier: 'Fashion Wholesale Co',
        minStockLevel: 15
    },
    {
        id: 'P005',
        name: 'Silk Scarf',
        sku: 'SCF005',
        price: 29.99,
        stock: 22,
        category: 'Accessories',
        supplier: 'Textile Imports Ltd',
        minStockLevel: 10
    }
];

// Purchase Orders/Orders data (Features#9 Order and Invoice System)
export const MOCK_ORDERS: PurchaseOrder[] = [{
    id: 'PO-2024-001',
    date: '2024-01-15',
    supplierId: 'S001',
    items: [{ productId: 'P001', quantity: 50, productName: 'Summer Shirt', price: 45.99 }],
    totalAmount: 2299.50,
    status: 'pending',
    lowStockDetected: true,
    createdAt: '2024-01-15'
}];

// Invoices tracking system (Feature#10 Automatic Supplier Email)
export const MOCK_INVOICES: Invoice[] = [{
    id: 'INV20240001',
    supplierId: 'S001',
    items: [{ productId: 'P001', quantity: 50, price: 45.99 }],
    totalAmount: 2299.50,
    status: 'sent',
    sentToEmail: 'supplier1@elegance.com',
    createdAt: '2024-01-15',
    invoiceNumber: 'INV-20240001'
}];

// SALES data remains same as before
export const MOCK_SALES: Sale[] = [];

