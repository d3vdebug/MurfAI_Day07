'use client';

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { CartState, CartAction, CartItem } from '@/types/cart';

// Initial state
const initialCartState: CartState = {
  items: [],
  totalItems: 0,
  totalPrice: 0,
  isVisible: true, // Always show cart
};

// Cart reducer
function cartReducer(state: CartState, action: CartAction): CartState {
  console.log('[CART-REDUCER] Action received:', action.type, action.payload);
  
  switch (action.type) {
    case 'ADD_ITEM': {
      const newItem: CartItem = action.payload;
      console.log('[CART-REDUCER] Processing ADD_ITEM:', newItem);
      const existingItemIndex = state.items.findIndex(item => item.id === newItem.id);
      
      let updatedItems: CartItem[];
      
      if (existingItemIndex >= 0) {
        // Update existing item quantity
        updatedItems = state.items.map((item, index) =>
          index === existingItemIndex
            ? { ...item, quantity: item.quantity + newItem.quantity }
            : item
        );
      } else {
        // Add new item
        updatedItems = [...state.items, newItem];
      }
      
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
        totalPrice,
        isVisible: true, // Show cart when item is added
      };
    }
    
    case 'REMOVE_ITEM': {
      const { itemId, quantity = 1 } = action.payload;
      const itemToRemove = state.items.find(item => item.id === itemId);
      
      if (!itemToRemove) return state;
      
      let updatedItems: CartItem[];
      
      if (quantity >= itemToRemove.quantity) {
        // Remove entire item
        updatedItems = state.items.filter(item => item.id !== itemId);
      } else {
        // Reduce quantity
        updatedItems = state.items.map(item =>
          item.id === itemId
            ? { ...item, quantity: item.quantity - quantity }
            : item
        );
      }
      
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
        totalPrice,
      };
    }
    
    case 'UPDATE_QUANTITY': {
      const { itemId, quantity } = action.payload;
      
      if (quantity <= 0) {
        // Remove item if quantity is 0 or negative
        return cartReducer(state, { type: 'REMOVE_ITEM', payload: { itemId } });
      }
      
      const updatedItems = state.items.map(item =>
        item.id === itemId ? { ...item, quantity } : item
      );
      
      const totalItems = updatedItems.reduce((sum, item) => sum + item.quantity, 0);
      const totalPrice = updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      
      return {
        ...state,
        items: updatedItems,
        totalItems,
        totalPrice,
      };
    }
    
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        totalItems: 0,
        totalPrice: 0,
      };
    
    case 'TOGGLE_VISIBILITY':
      return {
        ...state,
        isVisible: !state.isVisible,
      };
    
    default:
      return state;
  }
}

// Context
interface CartContextValue {
  state: CartState;
  addItem: (item: CartItem) => void;
  removeItem: (itemId: string, quantity?: number) => void;
  removeEntireItem: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
  clearCart: () => void;
  clearAllItems: () => void;
  toggleVisibility: () => void;
  showCart: () => void;
  hideCart: () => void;
}

const CartContext = createContext<CartContextValue | undefined>(undefined);

// Provider component
interface CartProviderProps {
  children: ReactNode;
}

export function CartProvider({ children }: CartProviderProps) {
  const [state, dispatch] = useReducer(cartReducer, initialCartState);
  
  const addItem = (item: CartItem) => {
    console.log('[CART-CONTEXT] addItem called with:', item);
    dispatch({ type: 'ADD_ITEM', payload: item });
  };
  
  const removeItem = (itemId: string, quantity = 1) => {
    console.log('[CART-CONTEXT] removeItem called with:', { itemId, quantity });
    
    // Ensure quantity is valid
    const validQuantity = Math.max(1, quantity);
    dispatch({ type: 'REMOVE_ITEM', payload: { itemId, quantity: validQuantity } });
  };
  
  const removeEntireItem = (itemId: string) => {
    console.log('[CART-CONTEXT] removeEntireItem called with:', itemId);
    dispatch({ type: 'REMOVE_ITEM', payload: { itemId } });
  };
  
  const updateQuantity = (itemId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { itemId, quantity } });
  };
  
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };
  
  const clearAllItems = () => {
    console.log('[CART-CONTEXT] clearAllItems called');
    dispatch({ type: 'CLEAR_CART' });
  };
  
  const toggleVisibility = () => {
    dispatch({ type: 'TOGGLE_VISIBILITY' });
  };
  
  const showCart = () => {
    if (!state.isVisible) {
      dispatch({ type: 'TOGGLE_VISIBILITY' });
    }
  };
  
  const hideCart = () => {
    if (state.isVisible) {
      dispatch({ type: 'TOGGLE_VISIBILITY' });
    }
  };
  
  const value: CartContextValue = {
    state,
    addItem,
    removeItem,
    removeEntireItem,
    updateQuantity,
    clearCart,
    clearAllItems,
    toggleVisibility,
    showCart,
    hideCart,
  };
  
  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

// Hook to use cart context
export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}