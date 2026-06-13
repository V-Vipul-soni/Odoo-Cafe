export interface KDSItem {
  id: string;
  productName: string;
  quantity: number;
  kdsStatus: string;
}

export interface KDSOrderPayload {
  orderId: string;
  orderNumber: string;
  tableNumber: string;
  floorName: string;
  items: KDSItem[];
  status: string;
  createdAt: Date;
}

export interface OrderStatusPayload {
  orderId: string;
  tableId: string;
  status: string;
  updatedAt: Date;
}

export interface ItemStatusPayload {
  orderId: string;
  itemId: string;
  kdsStatus: string;
}

export interface TableStatusPayload {
  tableId: string;
  status: string;
  currentOrderId?: string;
}

export interface SessionClosedPayload {
  sessionId: string;
  closingTotal: number;
  closedAt: Date;
}
