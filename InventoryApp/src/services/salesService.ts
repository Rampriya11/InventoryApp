import { apiRequest } from './api';

export interface SaleRecord {
  id: string;
  total: number;
  createdAt: string;
  status: string;
  saleNumber?: string;
  staffName: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
}

type BackendSale = {
  _id: string;
  total: number;
  createdAt: string;
  status: string;
  saleNumber?: string;
  items: Array<{
    productId: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }>;
  staffId?: {
    name?: string;
  };
};

type SaleListResponse = {
  data: BackendSale[];
};

type SaleResponse = {
  data: BackendSale;
};

export type CreateSalePayload = {
  items: Array<{
    productId: string;
    quantity: number;
  }>;
  paymentMethod?: 'cash' | 'card' | 'upi';
  notes?: string;
  discount?: number;
};

const mapSale = (sale: BackendSale): SaleRecord => ({
  id: sale._id,
  total: sale.total,
  createdAt: sale.createdAt,
  status: sale.status,
  saleNumber: sale.saleNumber,
  staffName: sale.staffId?.name || 'Unknown staff',
  items: sale.items,
});

export const salesService = {
  async getSales(limit = 10): Promise<SaleRecord[]> {
    const response = await apiRequest<SaleListResponse>(`/sales?limit=${limit}`);
    return response.data.map(mapSale);
  },

  async createSale(payload: CreateSalePayload): Promise<SaleRecord> {
    const response = await apiRequest<SaleResponse>('/sales', {
      method: 'POST',
      body: payload,
    });

    return mapSale(response.data);
  },
};
