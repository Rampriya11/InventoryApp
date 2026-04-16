// Group low-stock products by supplier - one invoice per supplier
import type { OrderStatus, PurchaseOrder } from '../utils/mockData';

interface ReorderGroup {
  supplier: string;
  email: string;
  products: any[];
  total: number;
}

export const groupLowStockBySupplier = (products: any[]) => {
  return products.reduce((acc: Record<string, ReorderGroup>, product) => {
    const supplier = product.supplier;
    if (!acc[supplier]) {
      acc[supplier] = {
        supplier,
        email: getSupplierEmail(supplier), 
        products: [],
        total: 0
      };
    }
    acc[supplier].products.push(product);
    acc[supplier].total += product.price * (product.minStockLevel - product.stock);
    return acc;
  }, {} as Record<string, ReorderGroup>);
};

export const buildPurchaseOrder = (group: ReorderGroup, index: number): PurchaseOrder => ({
  id: `PO-${new Date().getFullYear()}-${String(index).padStart(3, '0')}`,
  date: new Date().toLocaleDateString(),
  supplierId: group.supplier,
  items: group.products.map(p => ({
    productId: p.id,
    productName: p.name,
    quantity: p.minStockLevel - p.stock,
    price: p.price,
    total: p.price * (p.minStockLevel - p.stock)
  })),
  totalAmount: group.total,
  status: 'pending' as OrderStatus,
  lowStockDetected: true,
  createdAt: new Date().toISOString(),
});

export const buildAllPurchaseOrders = (products: any[]) => {
  const groups = groupLowStockBySupplier(products);
  return Object.values(groups).map((group, index) => buildPurchaseOrder(group, index + 1));
};

// Helper
const getSupplierEmail = (supplierName: string) => {
  // Mock mapping
  const emails = {
    'Fashion Wholesale Co': 'supplier1@elegance.com',
    'Textile Imports Ltd': 'supplier2@elegance.com',
  };
  return emails[supplierName as keyof typeof emails] || 'supplier@example.com';
};

