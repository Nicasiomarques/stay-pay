export interface TabItem {
  id: string;
  label: string;
  icon: any;
  requiredRole?: 'SUPERUSER' | 'HOTEL_ADMIN' | 'USER';
}

export interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: any;
  trend?: 'up' | 'down' | 'neutral';
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: string | number;
}

export interface RevenueChartProps {
  data: {
    date: string;
    revenue: number;
    bookings: number;
  }[];
  period: string;
}

export interface TableColumn<T> {
  key: keyof T | string;
  label: string;
  sortable?: boolean;
  render?: (value: any, row: T) => React.ReactNode;
}

export interface TablePaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}
