'use client';

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingCartIcon, PlusIcon, MinusIcon, TrashIcon, CheckCircle, XCircle } from '@phosphor-icons/react';
import { Button } from '@/components/livekit/button';

interface CartNotificationProps {
  id: string;
  message: string;
  type: 'add' | 'remove' | 'show' | 'clear' | 'total';
  onDismiss: (id: string) => void;
  className?: string;
}

const ICON_MAP = {
  add: CheckCircle,
  remove: MinusIcon,
  show: ShoppingCartIcon,
  clear: TrashIcon,
  total: ShoppingCartIcon,
};

const COLOR_MAP = {
  add: 'bg-emerald-500/20 text-emerald-500 border-emerald-500/20',
  remove: 'bg-rose-500/20 text-rose-500 border-rose-500/20',
  show: 'bg-blue-500/20 text-blue-500 border-blue-500/20',
  clear: 'bg-slate-500/20 text-slate-500 border-slate-500/20',
  total: 'bg-violet-500/20 text-violet-500 border-violet-500/20',
};

export function CartNotification({
  id,
  message,
  type,
  onDismiss,
  className
}: CartNotificationProps) {
  const Icon = ICON_MAP[type];
  const colorClass = COLOR_MAP[type];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: -20, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
      className={`flex items-center gap-3 bg-background/80 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl p-4 min-w-[320px] max-w-[400px] ${className}`}
    >
      {/* Icon */}
      <div className={`${colorClass} rounded-lg p-2 flex-shrink-0 border`}>
        <Icon weight="fill" className="w-5 h-5" />
      </div>

      {/* Message */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-foreground leading-snug">
          {message}
        </p>
      </div>

      {/* Dismiss button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => onDismiss(id)}
        className="h-6 w-6 text-muted-foreground hover:text-foreground hover:bg-white/5 -mr-1"
      >
        <span className="sr-only">Dismiss</span>
        <XCircle weight="fill" className="w-4 h-4" />
      </Button>
    </motion.div>
  );
}

interface CartNotificationContainerProps {
  notifications: Array<{
    id: string;
    message: string;
    type: 'add' | 'remove' | 'show' | 'clear' | 'total';
    timestamp: number;
  }>;
  onDismiss: (id: string) => void;
  className?: string;
}

export function CartNotificationContainer({
  notifications,
  onDismiss,
  className
}: CartNotificationContainerProps) {
  return (
    <div className={`fixed bottom-6 left-6 z-50 flex flex-col-reverse gap-2 ${className}`}>
      <AnimatePresence mode="popLayout">
        {notifications.map((notification) => (
          <CartNotification
            key={notification.id}
            id={notification.id}
            message={notification.message}
            type={notification.type}
            onDismiss={onDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}