export interface User {
  id: number;
  name: string;
  email: string;
  role: 'ADMIN' | 'EMPLOYEE';
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string | null;
  unit: string;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

export interface StockMovement {
  id: number;
  product: Product;
  type: 'IN' | 'OUT';
  quantity: number;
  reason: string | null;
  performedBy: User;
  createdAt: string;
}

export interface PurchaseRequest {
  id: number;
  product: Product;
  quantity: number;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedBy: User;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}
