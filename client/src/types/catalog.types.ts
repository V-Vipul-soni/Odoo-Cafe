export interface Category {
  id: string;
  name: string;
  colorHex: string;
  createdAt: string;
  _count?: {
    products: number;
  };
}
