'use client';

import { useEffect, useRef } from 'react';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useCart } from '@/contexts/cart-context';
import { parseCartMessage, createCartItem } from '@/services/cart-parser';

/**
 * Simplified cart processor that directly processes chat messages
 * This bypasses the complex message tracking with a direct approach
 */
export function useSimpleCartProcessor({ enabled = true }: { enabled?: boolean } = {}) {
    const messages = useChatMessages();
    const { addItem, removeItem, clearCart, showCart } = useCart();
    const processedMessages = useRef<Set<string>>(new Set());

    useEffect(() => {
        if (!enabled || messages.length === 0) return;

        // Get the latest message
        const latestMessage = messages[messages.length - 1];
        const messageId = latestMessage.id;
        const messageContent = latestMessage.message;

        // Skip if already processed
        if (processedMessages.current.has(messageId)) {
            return;
        }

        // Skip local messages
        if (latestMessage.from?.isLocal) {
            return;
        }

        try {
            // Parse the message for cart actions
            const parsed = parseCartMessage(messageContent);
            console.log('[SIMPLE-CART] Parsed result:', parsed);

            if (parsed.action === 'add') {
                // Handle multiple items (ingredient requests)
                if (parsed.items && parsed.items.length > 0) {
                    console.log('[SIMPLE-CART] Adding multiple items:', parsed.items.length);
                    parsed.items.forEach((item, index) => {
                        const cartItem = createCartItem({
                            action: 'add',
                            item: item,
                            message: messageContent
                        });
                        if (cartItem) {
                            addItem(cartItem);
                        }
                    });
                    showCart();
                    processedMessages.current.add(messageId);
                }
                // Handle single item
                else if (parsed.item) {
                    console.log('[SIMPLE-CART] Creating cart item for:', parsed.item);
                    const cartItem = createCartItem(parsed);

                    if (cartItem) {
                        addItem(cartItem);
                        showCart();
                        processedMessages.current.add(messageId);
                    }
                }
            } else if (parsed.action === 'remove') {
                if (parsed.item && parsed.item.id) {
                    console.log('[SIMPLE-CART] Removing item:', parsed.item.id);
                    removeItem(parsed.item.id, parsed.item.quantity || 1);
                    processedMessages.current.add(messageId);
                }
            } else if (parsed.action === 'clear') {
                console.log('[SIMPLE-CART] Clearing cart');
                clearCart();
                processedMessages.current.add(messageId);
            } else if (parsed.action === 'show') {
                console.log('[SIMPLE-CART] Showing cart');
                showCart();
                processedMessages.current.add(messageId);
            }

        } catch (error) {
            console.error('[SIMPLE-CART] Error processing message:', error);
        }
    }, [messages, enabled, addItem, removeItem, clearCart, showCart]);

    return {
        processedCount: processedMessages.current.size,
        totalMessages: messages.length,
    };
}