// Cart types and interfaces

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  unit: string;
  category: string;
  tags: string[];
  description: string;
}

export interface CartState {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
  isVisible: boolean;
}

export interface CartAction {
  type: 'ADD_ITEM' | 'REMOVE_ITEM' | 'UPDATE_QUANTITY' | 'CLEAR_CART' | 'TOGGLE_VISIBILITY';
  payload?: any;
}

export interface CartMessage {
  action: 'add' | 'remove' | 'show' | 'clear';
  itemName?: string;
  itemId?: string;
  quantity?: number;
  price?: number;
  category?: string;
  total?: number;
}