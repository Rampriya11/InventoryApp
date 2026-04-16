import { Product } from '../utils/mockData';
import { apiRequest } from './api';

type BackendProduct = {
  _id: string;
  name: string;
  sku: string;
  price: number;
  stock: number;
  category: string;
  minStockLevel: number;
  supplierId?: {
    _id: string;
    name: string;
  } | string | null;
};

type ProductResponse = {
  data: BackendProduct;
};

type LowStockResponse = {
  data: Array<{
    productId: string;
    productName: string;
    sku: string;
    currentStock: number;
    minStockLevel: number;
    reorderQuantity?: number;
    shortageAmount: number;
  }>;
};

type StockMovementResponse = {
  data: Array<{
    _id: string;
    type: string;
    quantity: number;
    notes: string;
    createdAt: string;
    productId?: {
      _id: string;
      name: string;
      sku: string;
    };
    userId?: {
      _id: string;
      name?: string;
      email?: string;
      role?: 'admin' | 'manager' | 'staff';
    };
  }>;
};

export interface StockMovementRecord {
  id: string;
  type: string;
  quantity: number;
  notes: string;
  createdAt: string;
  productName: string;
  sku: string;
  userName: string;
  userRole?: 'admin' | 'manager' | 'staff';
}

const mapProduct = (product: BackendProduct): Product => ({
  id: product._id,
  name: product.name,
  sku: product.sku,
  price: product.price,
  stock: product.stock,
  category: product.category,
  supplier: typeof product.supplierId === 'object' ? product.supplierId?.name || '' : '',
  supplierId: typeof product.supplierId === 'object' ? product.supplierId?._id : product.supplierId || undefined,
  minStockLevel: product.minStockLevel,
});

export const stockService = {
  async updateStock(id: string, stock: number, notes = ''): Promise<Product> {
    const response = await apiRequest<ProductResponse>(`/products/${id}/stock`, {
      method: 'PUT',
      body: { stock, notes },
    });

    return mapProduct(response.data);
  },

  getLowStockAlerts() {
    return apiRequest<LowStockResponse>('/products/low-stock-alerts');
  },

  async getStockMovements(limit = 20): Promise<StockMovementRecord[]> {
    const response = await apiRequest<StockMovementResponse>(`/products/movements?limit=${limit}`);

    return response.data.map((movement) => ({
      id: movement._id,
      type: movement.type,
      quantity: movement.quantity,
      notes: movement.notes,
      createdAt: movement.createdAt,
      productName: movement.productId?.name || 'Unknown product',
      sku: movement.productId?.sku || '',
      userName: movement.userId?.name || 'Unknown user',
      userRole: movement.userId?.role,
    }));
  },
};
