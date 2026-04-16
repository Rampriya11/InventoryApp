import { apiRequest } from './api';

export interface SummaryReport {
  totalProducts: number;
  lowStockProducts: number;
  totalSales: number;
  totalRevenue: number;
  avgOrderValue: number;
}

export interface SalesReportItem {
  id: string;
  total: number;
  createdAt: string;
  saleNumber?: string;
  staffName: string;
}

export interface MonthlyTrendItem {
  monthKey: string;
  label: string;
  orders: number;
  revenue: number;
}

export interface StaffPerformanceItem {
  id: string;
  name: string;
  totalSales: number;
  totalRevenue: number;
  avgOrderValue: number;
}

type BackendSalesRecord = {
  _id: string;
  total: number;
  createdAt: string;
  saleNumber?: string;
  staffId?: {
    name?: string;
  };
};

type SalesReportResponse = {
  data: BackendSalesRecord[];
  summary: {
    totalSales: number;
    totalRevenue: number;
    avgOrderValue?: number;
    minOrder?: number;
    maxOrder?: number;
  };
};

type SummaryResponse = {
  data: SummaryReport;
};

type SalesByStaffResponse = {
  data: Array<{
    _id: string;
    totalSales: number;
    totalRevenue: number;
    avgOrderValue: number;
    staffInfo?: Array<{
      name?: string;
      email?: string;
    }>;
  }>;
};

const formatMonthLabel = (date: Date) =>
  date.toLocaleString('en-US', {
    month: 'short',
    year: 'numeric',
  });

const formatMonthKey = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;

const buildMonthRange = (months: number) => {
  const result: { key: string; label: string }[] = [];
  const cursor = new Date();
  cursor.setDate(1);
  cursor.setHours(0, 0, 0, 0);
  cursor.setMonth(cursor.getMonth() - (months - 1));

  for (let index = 0; index < months; index += 1) {
    const current = new Date(cursor);
    current.setMonth(cursor.getMonth() + index);
    result.push({
      key: formatMonthKey(current),
      label: formatMonthLabel(current),
    });
  }

  return result;
};

export const reportService = {
  getSummary() {
    return apiRequest<SummaryResponse>('/reports/summary');
  },

  async getSalesReport(dateFrom?: string, dateTo?: string) {
    const params = [
      dateFrom ? `dateFrom=${encodeURIComponent(dateFrom)}` : null,
      dateTo ? `dateTo=${encodeURIComponent(dateTo)}` : null,
    ].filter(Boolean);

    const query = params.length > 0 ? `?${params.join('&')}` : '';
    return apiRequest<SalesReportResponse>(`/reports/sales${query}`);
  },

  async getSalesByStaff(dateFrom?: string, dateTo?: string) {
    const params = [
      dateFrom ? `dateFrom=${encodeURIComponent(dateFrom)}` : null,
      dateTo ? `dateTo=${encodeURIComponent(dateTo)}` : null,
    ].filter(Boolean);

    const query = params.length > 0 ? `?${params.join('&')}` : '';
    return apiRequest<SalesByStaffResponse>(`/reports/sales-by-staff${query}`);
  },

  async getMonthlyTrends(months = 6): Promise<MonthlyTrendItem[]> {
    const end = new Date();
    const start = new Date();
    start.setMonth(end.getMonth() - (months - 1));
    start.setDate(1);
    start.setHours(0, 0, 0, 0);

    const response = await this.getSalesReport(start.toISOString(), end.toISOString());
    const monthsMap = new Map<string, MonthlyTrendItem>();

    buildMonthRange(months).forEach(({ key, label }) => {
      monthsMap.set(key, { monthKey: key, label, orders: 0, revenue: 0 });
    });

    response.data.forEach((sale) => {
      const date = new Date(sale.createdAt);
      const key = formatMonthKey(date);
      const month = monthsMap.get(key);

      if (!month) {
        return;
      }

      month.orders += 1;
      month.revenue += sale.total;
    });

    return Array.from(monthsMap.values());
  },

  toMonthlyCsv(trends: MonthlyTrendItem[]) {
    const rows = [
      ['Month', 'Orders', 'Revenue'],
      ...trends.map((trend) => [trend.label, String(trend.orders), trend.revenue.toFixed(2)]),
    ];

    return rows.map((row) => row.join(',')).join('\n');
  },

  mapSalesRecords(records: BackendSalesRecord[]): SalesReportItem[] {
    return records.map((sale) => ({
      id: sale._id,
      total: sale.total,
      createdAt: sale.createdAt,
      saleNumber: sale.saleNumber,
      staffName: sale.staffId?.name || 'Unknown staff',
    }));
  },

  mapSalesByStaff(records: SalesByStaffResponse['data']): StaffPerformanceItem[] {
    return records.map((staff) => ({
      id: staff._id,
      name: staff.staffInfo?.[0]?.name || 'Unknown staff',
      totalSales: staff.totalSales,
      totalRevenue: staff.totalRevenue,
      avgOrderValue: staff.avgOrderValue || 0,
    }));
  },
};
