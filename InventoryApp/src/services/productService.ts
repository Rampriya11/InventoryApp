import { Product } from '../utils/mockData';
import { apiRequest } from './api';

type BackendSupplier = {
  _id: string;
  name: string;
};

type BackendProduct = {
  _id: string;
  name: string;
  sku: string;
  description?: string;
  price: number;
  cost?: number;
  stock: number;
  category: string;
  minStockLevel: number;
  supplierId?: string | BackendSupplier | null;
  image?: string | null;
};

type ProductResponse = {
  data: BackendProduct;
};

type ProductListResponse = {
  data: BackendProduct[];
};

type ProductPayload = {
  name: string;
  sku: string;
  price: number;
  category: string;
  minStockLevel: number;
  supplierId?: string | null;
  stock?: number;
};

const mapProduct = (product: BackendProduct): Product => {
  const supplier =
    product.supplierId && typeof product.supplierId === 'object' ? product.supplierId.name : '';
  const supplierId =
    product.supplierId && typeof product.supplierId === 'object'
      ? product.supplierId._id
      : typeof product.supplierId === 'string'
        ? product.supplierId
        : undefined;

  return {
    id: product._id,
    name: product.name,
    sku: product.sku,
    price: product.price,
    stock: product.stock,
    category: product.category,
    supplier,
    supplierId,
    image: product.image || undefined,
    minStockLevel: product.minStockLevel,
    description: product.description || '',
    cost: product.cost || 0,
  };
};

export const productService = {
  async getProducts(): Promise<Product[]> {
    const response = await apiRequest<ProductListResponse>('/products');
    return response.data.map(mapProduct);
  },

  async createProduct(payload: ProductPayload): Promise<Product> {
    const response = await apiRequest<ProductResponse>('/products', {
      method: 'POST',
      body: payload,
    });
    return mapProduct(response.data);
  },

  async updateProduct(id: string, payload: ProductPayload): Promise<Product> {
    const response = await apiRequest<ProductResponse>(`/products/${id}`, {
      method: 'PUT',
      body: payload,
    });
    return mapProduct(response.data);
  },

  async updateProductStock(id: string, stock: number): Promise<Product> {
    const response = await apiRequest<ProductResponse>(`/products/${id}/stock`, {
      method: 'PUT',
      body: { stock },
    });
    return mapProduct(response.data);
  },

  deleteProduct(id: string) {
    return apiRequest<{ message: string }>(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};
