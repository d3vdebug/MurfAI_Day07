'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ShoppingCartIcon } from '@phosphor-icons/react';
import { useCart } from '@/contexts/cart-context';
import { Button } from '@/components/livekit/button';

interface CartFloatingButtonProps {
  className?: string;
}

export function CartFloatingButton({ className }: CartFloatingButtonProps) {
  const { state, toggleVisibility } = useCart();

  const formatPrice = (price: number) => `₹${price.toFixed(2)}`;

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ 
        scale: state.totalItems > 0 ? 1 : 0, 
        opacity: state.totalItems > 0 ? 1 : 0 
      }}
      transition={{ 
        type: 'spring', 
        stiffness: 400, 
        damping: 25,
        delay: state.totalItems > 0 ? 0.2 : 0
      }}
      className={`fixed bottom-20 right-4 z-30 ${className}`}
    >
      <Button
        variant="default"
        size="lg"
        onClick={toggleVisibility}
        className="relative h-14 w-14 rounded-full shadow-lg hover:shadow-xl transition-shadow bg-primary hover:bg-primary/90"
      >
        <ShoppingCartIcon weight="bold" className="w-6 h-6" />
        
        {/* Item count badge */}
        {state.totalItems > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-2 -right-2 bg-destructive text-destructive-foreground text-xs font-bold rounded-full h-6 w-6 flex items-center justify-center min-w-[1.5rem]"
          >
            {state.totalItems > 99 ? '99+' : state.totalItems}
          </motion.div>
        )}
        
        {/* Total price tooltip */}
        {state.totalPrice > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-16 left-1/2 -translate-x-1/2 bg-background border border-border rounded-md px-2 py-1 text-xs font-medium whitespace-nowrap shadow-md"
          >
            {formatPrice(state.totalPrice)}
            <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-border" />
          </motion.div>
        )}
      </Button>
    </motion.div>
  );
}