import React, { createContext, useContext, useReducer, useMemo, ReactNode } from 'react';

export interface CartItem {
  productId: string;
  productName: string;
  categoryColor: string;
  unitPrice: number;
  quantity: number;
  taxRate: number;
}

export interface CartState {
  existingOrderId: string | null;
  orderStatus: string | null;
  tableId: string | null;
  tableName: string | null;
  items: CartItem[];
  customerId: string | null;
  customerName: string | null;
  couponCode: string | null;
  discountAmount: number;
  isLoading: boolean;
}

type Action =
  | { type: 'SET_TABLE'; payload: { tableId: string; tableName: string } }
  | { type: 'LOAD_EXISTING_ORDER'; payload: { orderId: string; orderStatus: string; items: CartItem[]; couponCode?: string | null; discountAmount?: number } }
  | { type: 'ADD_ITEM'; payload: Omit<CartItem, 'quantity'> & { quantity?: number } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'SET_CUSTOMER'; payload: { id: string | null; name: string | null } }
  | { type: 'REMOVE_CUSTOMER' }
  | { type: 'APPLY_COUPON'; payload: { code: string; amount: number } }
  | { type: 'REMOVE_COUPON' }
  | { type: 'SET_LOADING'; payload: boolean };

export const initialCartState: CartState = {
  existingOrderId: null,
  orderStatus: null,
  tableId: null,
  tableName: null,
  items: [],
  customerId: null,
  customerName: null,
  couponCode: null,
  discountAmount: 0,
  isLoading: false,
};

export function cartReducer(state: CartState, action: Action): CartState {
  switch (action.type) {
    case 'SET_TABLE':
      return { ...state, tableId: action.payload.tableId, tableName: action.payload.tableName };
    
    case 'LOAD_EXISTING_ORDER':
      return { 
        ...state, 
        existingOrderId: action.payload.orderId,
        orderStatus: action.payload.orderStatus,
        items: action.payload.items,
        couponCode: action.payload.couponCode || null,
        discountAmount: action.payload.discountAmount || 0
      };

    case 'ADD_ITEM': {
      const existing = state.items.find(i => i.productId === action.payload.productId);
      const addQty = action.payload.quantity || 1;
      if (existing) {
        return {
          ...state,
          items: state.items.map(i => 
            i.productId === action.payload.productId 
              ? { ...i, quantity: Math.min(99, i.quantity + addQty) } 
              : i
          )
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: addQty }]
      };
    }

    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter(i => i.productId !== action.payload.productId) };

    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(i =>
          i.productId === action.payload.productId
            ? { ...i, quantity: Math.max(1, Math.min(99, action.payload.quantity)) }
            : i
        )
      };

    case 'CLEAR_CART':
      return { ...initialCartState };

    case 'SET_CUSTOMER':
      return { ...state, customerId: action.payload.id, customerName: action.payload.name };

    case 'REMOVE_CUSTOMER':
      return { ...state, customerId: null, customerName: null };

    case 'APPLY_COUPON':
      return { ...state, couponCode: action.payload.code, discountAmount: action.payload.amount };

    case 'REMOVE_COUPON':
      return { ...state, couponCode: null, discountAmount: 0 };

    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };

    default:
      return state;
  }
}

interface CartContextValue extends CartState {
  dispatch: React.Dispatch<Action>;
  itemCount: number;
  subtotal: number;
  taxTotal: number;
  grandTotal: number;
  // Compatibility wrapper for the old setter
  setCustomer: (id: string | null, name: string | null) => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);

  const computations = useMemo(() => {
    let count = 0;
    let sub = 0;
    let tax = 0;

    state.items.forEach(item => {
      count += item.quantity;
      const lineTotal = item.unitPrice * item.quantity;
      sub += lineTotal;
      tax += lineTotal * (item.taxRate / 100);
    });

    const grand = Math.max(0, sub + tax - state.discountAmount);

    return {
      itemCount: count,
      subtotal: parseFloat(sub.toFixed(2)),
      taxTotal: parseFloat(tax.toFixed(2)),
      grandTotal: parseFloat(grand.toFixed(2)),
    };
  }, [state.items, state.discountAmount]);

  const setCustomer = (id: string | null, name: string | null) => {
    dispatch({ type: 'SET_CUSTOMER', payload: { id, name } });
  };

  return (
    <CartContext.Provider value={{ ...state, ...computations, dispatch, setCustomer }}>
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
