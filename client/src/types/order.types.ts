import { Product } from './catalog.types';

export type OrderStatus = 'DRAFT' | 'SENT_TO_KITCHEN' | 'PREPARING' | 'READY' | 'PAID' | 'CANCELLED';
export type KdsItemStatus = 'PENDING' | 'PREPARING' | 'DONE';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  quantity: number;
  unitPrice: string | number;
  kdsStatus: KdsItemStatus;
}

export interface Order {
  id: string;
  sessionId: string;
  tableId: string;
  table?: { number: number, id: string };
  customerId: string | null;
  customer?: { id: string, name: string };
  status: OrderStatus;
  subtotal: string | number;
  taxTotal: string | number;
  discountTotal: string | number;
  grandTotal: string | number;
  createdAt: string;
  items?: OrderItem[];
  couponId?: string | null;
  coupon?: { id: string, code: string } | null;
  createdBy?: { name: string };
}
