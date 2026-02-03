// Mock data for vendor dashboard orders
export type OrderStatus = 'new' | 'preparing' | 'ready' | 'completed' | 'cancelled';
export type PaymentStatus = 'paid' | 'pending' | 'failed' | 'unpaid';

export interface OrderItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
  notes?: string;
  basePrepTime?: number;
  batchSettings?: {
    threshold: number;
    buffer: number;
  };
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  items: OrderItem[];
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  total: number;
  note?: string;
  createdAt: Date;
  estimatedPrepTime?: number;
  acceptedAt?: Date;
  orderType?: 'dine_in' | 'takeaway';
}

// Generate mock orders
export const mockOrders: Order[] = [
  {
    id: '1',
    orderNumber: '#88',
    customerName: 'Dave M.',
    items: [
      { id: '1', name: 'Spicy Wings (6pc)', quantity: 2, price: 12.00, basePrepTime: 12 },
      { id: '2', name: 'Fries (Large)', quantity: 1, price: 4.50, basePrepTime: 5 },
      { id: '3', name: 'Coke Zero', quantity: 1, price: 2.50, basePrepTime: 1 },
    ],
    status: 'new',
    paymentStatus: 'paid',
    total: 31.00,
    note: 'Extra spicy sauce on the side please.',
    createdAt: new Date(Date.now() - 2 * 60 * 1000),
  },
  {
    id: '2',
    orderNumber: '#87',
    customerName: 'Sarah J.',
    items: [
      { id: '1', name: 'Family Combo', quantity: 1, price: 34.99, basePrepTime: 20 },
      { id: '2', name: 'Biscuits', quantity: 4, price: 6.00, basePrepTime: 5 },
    ],
    status: 'preparing',
    paymentStatus: 'paid',
    total: 40.99,
    createdAt: new Date(Date.now() - 5 * 60 * 1000),
  },
  {
    id: '3',
    orderNumber: '#86',
    customerName: 'Guest 302',
    items: [
      { id: '1', name: 'Chicken Sandwich', quantity: 1, price: 8.50, basePrepTime: 10 },
      { id: '2', name: 'Fries (M)', quantity: 1, price: 3.50, basePrepTime: 5 },
    ],
    status: 'preparing',
    paymentStatus: 'paid',
    total: 12.00,
    createdAt: new Date(Date.now() - 8 * 60 * 1000),
  },
  {
    id: '4',
    orderNumber: '#85',
    customerName: 'Mike T.',
    items: [
      { id: '1', name: 'Wings (12pc)', quantity: 3, price: 45.00, basePrepTime: 15 },
    ],
    status: 'ready',
    paymentStatus: 'paid',
    total: 45.00,
    createdAt: new Date(Date.now() - 12 * 60 * 1000),
  },
  {
    id: '5',
    orderNumber: '#84',
    customerName: 'Emma L.',
    items: [
      { id: '1', name: 'Titan Bucket', quantity: 1, price: 24.99, basePrepTime: 18 },
      { id: '2', name: 'Cajun Fries', quantity: 2, price: 9.00, basePrepTime: 5 },
    ],
    status: 'completed',
    paymentStatus: 'paid',
    total: 33.99,
    createdAt: new Date(Date.now() - 25 * 60 * 1000),
  },
];

// Analytics mock data
export const dailySalesData = [
  { day: 'Mon', sales: 1240, orders: 42 },
  { day: 'Tue', sales: 980, orders: 35 },
  { day: 'Wed', sales: 1450, orders: 52 },
  { day: 'Thu', sales: 1320, orders: 48 },
  { day: 'Fri', sales: 1890, orders: 68 },
  { day: 'Sat', sales: 2150, orders: 78 },
  { day: 'Sun', sales: 1650, orders: 58 },
];

export const topSellingItems = [
  { name: 'Titan Spicy Bucket', sold: 156, revenue: 3899.44 },
  { name: 'Spicy Wings (6pc)', sold: 124, revenue: 1488.00 },
  { name: 'Chicken Sandwich', sold: 98, revenue: 833.00 },
  { name: 'Cajun Fries', sold: 87, revenue: 391.50 },
  { name: 'Inferno Wings', sold: 65, revenue: 1039.35 },
];

export const hourlyOrders = [
  { hour: '6PM', orders: 8 },
  { hour: '7PM', orders: 15 },
  { hour: '8PM', orders: 22 },
  { hour: '9PM', orders: 28 },
  { hour: '10PM', orders: 18 },
  { hour: '11PM', orders: 12 },
  { hour: '12AM', orders: 6 },
];

// Helper function to format time ago
export const formatTimeAgo = (date: Date): string => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};
