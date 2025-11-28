'use client';

import { useEffect, useRef, useState } from 'react';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useCart } from '@/contexts/cart-context';
import { parseCartMessage, createCartItem, type ParsedCartMessage } from '@/services/cart-parser';
import { type ReceivedChatMessage } from '@livekit/components-react';

interface CartMessageProcessorProps {
  enabled?: boolean;
}

interface Notification {
  id: string;
  message: string;
  type: 'add' | 'remove' | 'show' | 'clear' | 'total';
  timestamp: number;
}

/**
 * Custom hook that processes chat messages and automatically updates cart
 */
export function useCartMessageProcessor({ enabled = true }: CartMessageProcessorProps = {}) {
  const messages = useChatMessages();
  const { addItem, removeItem, clearCart, showCart } = useCart();
  const lastProcessedMessageId = useRef<string | null>(null);

  console.log('[CART-PROCESSOR] Hook called, messages count:', messages.length, 'enabled:', enabled);

  useEffect(() => {
    console.log('[CART-PROCESSOR] useEffect triggered, messages length:', messages.length, 'enabled:', enabled);

    if (!enabled || messages.length === 0) {
      console.log('[CART-PROCESSOR] Exiting early - enabled:', enabled, 'messages length:', messages.length);
      return;
    }

    // Get the latest message that hasn't been processed
    const latestMessage = messages[messages.length - 1];
    console.log('[CART-PROCESSOR] Latest message details:', {
      id: latestMessage.id,
      message: latestMessage.message.substring(0, 50),
      timestamp: latestMessage.timestamp,
      from: latestMessage.from?.identity
    });
    
    console.log('[CART-PROCESSOR] New message detected:', {
      id: latestMessage.id,
      message: latestMessage.message.substring(0, 100),
      from: latestMessage.from?.identity,
      isLocal: latestMessage.from?.isLocal,
      totalMessages: messages.length,
      timestamp: latestMessage.timestamp
    });
    
    // Skip if already processed for cart actions
    if (lastProcessedMessageId.current === latestMessage.id) {
      console.log('[CART-PROCESSOR] Skipping - already processed for cart:', latestMessage.id);
      return;
    }
    
    // Only process agent responses (not local messages)
    if (latestMessage.from?.isLocal) {
      console.log('[CART-PROCESSOR] Skipping - local message');
      return;
    }

    console.log('[CART-PROCESSOR] Processing agent message:', latestMessage.message.substring(0, 150));

    // Parse the message for cart-related actions
    const parsedMessage = parseCartMessage(latestMessage.message);
    console.log('[CART-PROCESSOR] Parsed result:', parsedMessage);

    if (parsedMessage.action === 'add' && parsedMessage.item) {
      console.log('[CART-PROCESSOR] Creating cart item for:', parsedMessage.item);
      try {
        const cartItem = createCartItem(parsedMessage);
        if (cartItem) {
          console.log('[CART-PROCESSOR] Created cart item:', cartItem);
          addItem(cartItem);
          console.log('[CART-PROCESSOR] Item added to cart successfully');
          // Show cart briefly to indicate the item was added
          setTimeout(() => showCart(), 100);
        } else {
          console.log('[CART-PROCESSOR] Failed to create cart item for:', parsedMessage.item);
        }
      } catch (error) {
        console.error('[CART-PROCESSOR] Error adding item to cart:', error);
      }
    } else if (parsedMessage.action === 'remove' && parsedMessage.item) {
      if (parsedMessage.item.id) {
        console.log('[CART-PROCESSOR] Removing item:', parsedMessage.item.id);
        removeItem(parsedMessage.item.id, parsedMessage.item.quantity || 1);
      }
    } else if (parsedMessage.action === 'clear') {
      console.log('[CART-PROCESSOR] Clearing cart');
      clearCart();
    } else if (parsedMessage.action === 'show') {
      console.log('[CART-PROCESSOR] Showing cart');
      showCart();
    } else {
      console.log('[CART-PROCESSOR] No cart action detected, message will be re-processable');
    }

    // Only mark message as processed if a cart action was actually taken
    if (parsedMessage.action !== 'none') {
      lastProcessedMessageId.current = latestMessage.id;
      console.log('[CART-PROCESSOR] Message marked as processed (cart action taken):', latestMessage.id, 'action:', parsedMessage.action);
    } else {
      console.log('[CART-PROCESSOR] Message not marked as processed (no cart action):', latestMessage.id);
    }
  }, [messages, addItem, removeItem, clearCart, showCart, enabled]);

  return {
    lastProcessedMessageId: lastProcessedMessageId.current,
  };
}

/**
 * Hook to get cart-related notifications from messages
 */
export function useCartNotifications() {
  const messages = useChatMessages();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const processedMessagesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (messages.length === 0) return;

    // Get the latest message that hasn't been processed
    const latestMessage = messages[messages.length - 1];
    
    // Skip if already processed or if it's a local message
    if (processedMessagesRef.current.has(latestMessage.id) || latestMessage.from?.isLocal) {
      return;
    }

    const parsedMessage = parseCartMessage(latestMessage.message);

    if (parsedMessage.action !== 'none') {
      const notification: Notification = {
        id: `notification-${latestMessage.id}`,
        message: latestMessage.message,
        type: parsedMessage.action as Notification['type'],
        timestamp: Date.now(),
      };

      setNotifications((prev: Notification[]) => [...prev, notification]);
      processedMessagesRef.current.add(latestMessage.id);

      // Auto-remove notification after 5 seconds
      setTimeout(() => {
        setNotifications((prev: Notification[]) => prev.filter(n => n.id !== notification.id));
      }, 5000);
    }
  }, [messages]);

  const removeNotification = (id: string) => {
    setNotifications((prev: Notification[]) => prev.filter(n => n.id !== id));
  };

  return {
    notifications,
    removeNotification,
  };
}