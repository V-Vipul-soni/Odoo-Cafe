export interface Category {
  id: string;
  name: string;
  colorHex: string;
  createdAt: string;
  _count?: {
    products: number;
  };
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  category?: Category;
  price: string | number; // Decimal string from DB
  uom: string;
  taxRate: string | number; // Decimal string from DB
  description: string | null;
  kdsVisible: boolean;
  isActive: boolean;
  createdAt: string;
}
