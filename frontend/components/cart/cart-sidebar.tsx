'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCartIcon, XIcon, MinusIcon, PlusIcon, TrashIcon } from '@phosphor-icons/react';
import { useCart } from '@/contexts/cart-context';
import { Button } from '@/components/livekit/button';
import { ScrollArea } from '@/components/livekit/scroll-area/scroll-area';

interface CartSidebarProps {
  className?: string;
}

export function CartSidebar({ className }: CartSidebarProps) {
  const { state, removeItem, updateQuantity, toggleVisibility } = useCart();

  const formatPrice = (price: number) => `₹${price.toFixed(2)}`;

  return (
    <AnimatePresence>
      {state.isVisible && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            onClick={toggleVisibility}
          />

          {/* Cart Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className={`fixed right-0 top-0 h-full w-full max-w-md bg-background border-l border-border shadow-2xl z-50 ${className}`}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <ShoppingCartIcon weight="bold" className="w-5 h-5" />
                <h2 className="text-lg font-semibold">Your Cart</h2>
                {state.totalItems > 0 && (
                  <span className="bg-primary text-primary-foreground text-xs px-2 py-1 rounded-full">
                    {state.totalItems}
                  </span>
                )}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleVisibility}
                className="h-8 w-8"
              >
                <XIcon weight="bold" className="w-4 h-4" />
              </Button>
            </div>

            {/* Cart Content */}
            <div className="flex flex-col h-full">
              {state.items.length === 0 ? (
                // Empty State
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                  <ShoppingCartIcon className="w-12 h-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">Your cart is empty</h3>
                  <p className="text-muted-foreground text-sm">
                    Add items to your cart while chatting with our assistant
                  </p>
                </div>
              ) : (
                <>
                  {/* Items List */}
                  <ScrollArea className="flex-1 px-4">
                    <div className="space-y-3 py-4">
                      {state.items.map((item) => (
                        <motion.div
                          key={item.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="bg-card border border-border rounded-lg p-3"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-medium text-sm truncate">
                                {item.name}
                              </h4>
                              <p className="text-xs text-muted-foreground">
                                {item.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                              </p>
                            </div>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => removeItem(item.id)}
                              className="h-6 w-6 text-muted-foreground hover:text-destructive"
                            >
                              <TrashIcon weight="bold" className="w-3 h-3" />
                            </Button>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                disabled={item.quantity <= 1}
                                className="h-6 w-6"
                              >
                                <MinusIcon weight="bold" className="w-3 h-3" />
                              </Button>
                              <span className="text-sm font-medium min-w-[2rem] text-center">
                                {item.quantity}
                              </span>
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="h-6 w-6"
                              >
                                <PlusIcon weight="bold" className="w-3 h-3" />
                              </Button>
                            </div>
                            <div className="text-right">
                              <div className="text-sm font-semibold">
                                {formatPrice(item.price * item.quantity)}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                {formatPrice(item.price)} each
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Footer */}
                  <div className="border-t border-border p-4 space-y-4">
                    {/* Total */}
                    <div className="flex items-center justify-between text-lg font-semibold">
                      <span>Total</span>
                      <span className="text-primary">
                        {formatPrice(state.totalPrice)}
                      </span>
                    </div>

                    {/* Action Buttons */}
                    <div className="space-y-2">
                      <Button
                        variant="default"
                        size="lg"
                        className="w-full"
                        disabled={state.items.length === 0}
                      >
                        Place Order
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        className="w-full"
                        onClick={() => {
                          state.items.forEach(item => removeItem(item.id));
                        }}
                        disabled={state.items.length === 0}
                      >
                        Clear Cart
                      </Button>
                    </div>

                    {/* Items Summary */}
                    {state.totalItems > 0 && (
                      <div className="text-center text-xs text-muted-foreground">
                        {state.totalItems} item{state.totalItems !== 1 ? 's' : ''} • {state.items.length} unique product{state.items.length !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}