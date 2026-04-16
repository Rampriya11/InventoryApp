import { apiRequest } from './api';

export interface SupplierOption {
  id: string;
  name: string;
}

export interface SupplierRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  contactPerson: string;
  paymentTerms: string;
  leadTime: number;
}

type BackendSupplier = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  contactPerson?: string;
  paymentTerms?: string;
  leadTime?: number;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

type SupplierListResponse = {
  data: BackendSupplier[];
};

type SupplierResponse = {
  data: BackendSupplier;
};

export type SupplierPayload = {
  name: string;
  email: string;
  phone: string;
  contactPerson?: string;
  paymentTerms?: string;
  leadTime?: number;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    zipCode?: string;
    country?: string;
  };
};

const formatAddress = (address?: BackendSupplier['address']) =>
  [address?.street, address?.city, address?.state, address?.zipCode, address?.country].filter(Boolean).join(', ');

const mapSupplier = (supplier: BackendSupplier): SupplierRecord => ({
  id: supplier._id,
  name: supplier.name,
  email: supplier.email,
  phone: supplier.phone,
  address: formatAddress(supplier.address),
  contactPerson: supplier.contactPerson || '',
  paymentTerms: supplier.paymentTerms || 'Net 30',
  leadTime: supplier.leadTime || 7,
});

export const supplierService = {
  async getSuppliers(): Promise<SupplierOption[]> {
    const response = await apiRequest<SupplierListResponse>('/suppliers');
    return response.data.map((supplier) => ({
      id: supplier._id,
      name: supplier.name,
    }));
  },

  async getSupplierRecords(): Promise<SupplierRecord[]> {
    const response = await apiRequest<SupplierListResponse>('/suppliers');
    return response.data.map(mapSupplier);
  },

  async createSupplier(payload: SupplierPayload): Promise<SupplierRecord> {
    const response = await apiRequest<SupplierResponse>('/suppliers', {
      method: 'POST',
      body: payload,
    });
    return mapSupplier(response.data);
  },

  async updateSupplier(id: string, payload: SupplierPayload): Promise<SupplierRecord> {
    const response = await apiRequest<SupplierResponse>(`/suppliers/${id}`, {
      method: 'PUT',
      body: payload,
    });
    return mapSupplier(response.data);
  },

  deleteSupplier(id: string) {
    return apiRequest<{ message: string }>(`/suppliers/${id}`, {
      method: 'DELETE',
    });
  },
};
