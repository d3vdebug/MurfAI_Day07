'use client';

import React from 'react';
import { useCart } from '@/contexts/cart-context';
import { CartItem } from '@/types/cart';

/**
 * Cart Workflow Test Component
 * This component demonstrates and tests all cart operations
 */
export function CartWorkflowTest() {
  const { state, addItem, removeItem, updateQuantity, clearCart, removeEntireItem } = useCart();

  // Test items for simulation
  const testItems: CartItem[] = [
    {
      id: 'turmeric_powder',
      name: 'Turmeric Powder (Haldi)',
      price: 331.17,
      quantity: 1,
      unit: '200g pack',
      category: 'indian_groceries',
      tags: ['spice', 'masala', 'turmeric', 'haldi', 'healthy', 'indian'],
      description: 'Pure turmeric powder'
    },
    {
      id: 'basmati_rice',
      name: 'Basmati Rice',
      price: 746.17,
      quantity: 1,
      unit: '5kg bag',
      category: 'indian_groceries',
      tags: ['rice', 'chawal', 'staple', 'indian', 'cooking'],
      description: 'Premium aged basmati rice'
    },
    {
      id: 'onions',
      name: 'Onions',
      price: 248.17,
      quantity: 2,
      unit: '1kg',
      category: 'indian_groceries',
      tags: ['vegetable', 'onion', 'pyaaz', 'cooking', 'indian'],
      description: 'Fresh red onions'
    }
  ];

  const testOperations = [
    {
      name: 'Add Multiple Items',
      operation: () => {
        testItems.forEach(item => addItem(item));
      },
      expectedResult: 'All 3 items should be added to cart'
    },
    {
      name: 'Update Turmeric Quantity',
      operation: () => {
        updateQuantity('turmeric_powder', 2);
      },
      expectedResult: 'Turmeric quantity should become 2'
    },
    {
      name: 'Remove 1 Onion',
      operation: () => {
        removeItem('onions', 1);
      },
      expectedResult: 'Onions quantity should become 1'
    },
    {
      name: 'Remove Entire Rice Item',
      operation: () => {
        removeEntireItem('basmati_rice');
      },
      expectedResult: 'Rice should be completely removed from cart'
    },
    {
      name: 'Clear All Items',
      operation: () => {
        clearCart();
      },
      expectedResult: 'Cart should be completely empty'
    }
  ];

  return (
    <div className="p-6 bg-background border rounded-lg">
      <h2 className="text-xl font-bold mb-4">Cart Workflow Test</h2>
      
      {/* Current Cart State */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold mb-2">Current Cart State:</h3>
        <div className="bg-muted p-4 rounded">
          {state.items.length === 0 ? (
            <p className="text-muted-foreground">Cart is empty</p>
          ) : (
            <ul className="space-y-1">
              {state.items.map(item => (
                <li key={item.id} className="flex justify-between">
                  <span>{item.quantity}x {item.name}</span>
                  <span>₹{(item.price * item.quantity).toFixed(2)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-2 pt-2 border-t">
            <strong>Total: ₹{state.totalPrice.toFixed(2)} ({state.totalItems} items)</strong>
          </div>
        </div>
      </div>

      {/* Test Operations */}
      <div className="space-y-3">
        <h3 className="text-lg font-semibold">Test Operations:</h3>
        {testOperations.map((test, index) => (
          <div key={index} className="flex items-center gap-3">
            <button
              onClick={test.operation}
              className="px-4 py-2 bg-primary text-primary-foreground rounded hover:bg-primary/90"
            >
              {test.name}
            </button>
            <span className="text-sm text-muted-foreground flex-1">
              {test.expectedResult}
            </span>
          </div>
        ))}
      </div>

      {/* Individual Item Tests */}
      <div className="mt-6 pt-6 border-t">
        <h3 className="text-lg font-semibold mb-3">Individual Item Operations:</h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => addItem(testItems[0])}
            className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Add Turmeric
          </button>
          <button
            onClick={() => addItem(testItems[1])}
            className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Add Rice
          </button>
          <button
            onClick={() => addItem(testItems[2])}
            className="px-3 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Add Onions
          </button>
          <button
            onClick={() => removeItem('turmeric_powder', 1)}
            className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Remove 1 Turmeric
          </button>
          <button
            onClick={() => removeEntireItem('basmati_rice')}
            className="px-3 py-2 bg-red-600 text-white rounded hover:bg-red-700"
          >
            Remove Rice (All)
          </button>
          <button
            onClick={() => updateQuantity('onions', 3)}
            className="px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Set Onions to 3
          </button>
        </div>
      </div>
    </div>
  );
}