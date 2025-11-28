'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCartIcon, MinusIcon, PlusIcon, TrashIcon, ReceiptIcon } from '@phosphor-icons/react';
import { useCart } from '@/contexts/cart-context';
import { Button } from '@/components/livekit/button';
import { ScrollArea } from '@/components/livekit/scroll-area/scroll-area';

interface CartPanelProps {
  className?: string;
}

export function CartPanel({ className }: CartPanelProps) {
  const { state, removeItem, updateQuantity } = useCart();

  const formatPrice = (price: number) => `₹${price.toFixed(2)}`;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3 }}
      className={`h-full flex flex-col bg-background/40 backdrop-blur-xl border-l border-white/10 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-6 border-b border-white/10 bg-gradient-to-r from-primary/10 to-transparent">
        <div className="bg-primary/20 p-2 rounded-lg text-primary">
          <ShoppingCartIcon weight="fill" className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-lg font-bold tracking-tight">Your Cart</h2>
          <p className="text-xs text-muted-foreground">
            {state.totalItems} item{state.totalItems !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      {/* Cart Content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        {state.items.length === 0 ? (
          // Empty State
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="bg-muted/30 p-6 rounded-full">
              <ShoppingCartIcon className="w-12 h-12 text-muted-foreground/50" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-semibold">Your cart is empty</h3>
              <p className="text-muted-foreground text-sm max-w-[200px] mx-auto">
                Start chatting to add items to your cart automatically
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Items List */}
            <ScrollArea className="flex-1 px-4">
              <div className="space-y-3 py-4">
                {state.items.map((item) => (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group relative bg-card/50 hover:bg-card/80 border border-white/5 hover:border-primary/20 rounded-xl p-4 transition-all duration-200 shadow-sm hover:shadow-md"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1 min-w-0 pr-3">
                        <h4 className="font-semibold text-sm leading-tight text-foreground">
                          {item.name}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-1 font-medium bg-muted/50 inline-block px-2 py-0.5 rounded-md">
                          {item.category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeItem(item.id)}
                        className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <TrashIcon weight="bold" className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 bg-background/50 rounded-lg p-1 border border-white/5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                          className="h-6 w-6 hover:bg-background rounded-md"
                        >
                          <MinusIcon weight="bold" className="w-3 h-3" />
                        </Button>
                        <span className="text-sm font-semibold w-6 text-center tabular-nums">
                          {item.quantity}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-6 w-6 hover:bg-background rounded-md"
                        >
                          <PlusIcon weight="bold" className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-bold text-primary tabular-nums">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                        <div className="text-[10px] text-muted-foreground tabular-nums">
                          {formatPrice(item.price)} each
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ScrollArea>

            {/* Footer with Total */}
            <div className="p-6 bg-gradient-to-t from-background/80 to-background/20 backdrop-blur-md border-t border-white/10 space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span>
                  <span>{formatPrice(state.totalPrice)}</span>
                </div>
                <div className="flex items-center justify-between text-lg font-bold">
                  <span>Total</span>
                  <span className="text-primary text-xl">
                    {formatPrice(state.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  className="w-full border-white/10 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/20"
                  onClick={() => {
                    state.items.forEach(item => removeItem(item.id));
                  }}
                  disabled={state.items.length === 0}
                >
                  Clear
                </Button>
                <Button
                  variant="default"
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20"
                  disabled={state.items.length === 0}
                >
                  Checkout
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}