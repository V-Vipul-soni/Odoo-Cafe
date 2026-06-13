import React, { createContext, useContext, useState, ReactNode } from 'react';

interface CartContextType {
  customerId: string | null;
  customerName: string | null;
  setCustomer: (id: string | null, name: string | null) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState<string | null>(null);

  const setCustomer = (id: string | null, name: string | null) => {
    setCustomerId(id);
    setCustomerName(name);
  };

  return (
    <CartContext.Provider value={{ customerId, customerName, setCustomer }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
