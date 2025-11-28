// Test file to debug agent message processing

import { parseCartMessage, createCartItem } from '@/services/cart-parser';

// Test various agent message formats
const testMessages = [
  "✅ Added 1x Rice to your cart",
  "I've added basmati rice to your cart",
  "Here's some onions for the cart",
  "Don't forget the tomatoes",
  "Adding 2x garlic to cart",
  "I need some milk",
  "Putting dal in the cart",
  "Here are some spices for cooking",
  // Test the specific agent message that's failing
  "Wonderful choice! Basmati rice is perfect for so m…ear? Perhaps some aromatic spices to go with it?",
  // Test ingredient requests
  "I need ingredients for biryani",
  "Add items for biryani",
  "What do I need for biryani?"
];

console.log('[CART-TEST] Testing message parsing...\n');

testMessages.forEach((message, index) => {
  console.log(`[CART-TEST] Test ${index + 1}: "${message}"`);
  
  const parsed = parseCartMessage(message);
  console.log(`[CART-TEST] Parsed result:`, parsed);
  
  // Handle multiple items (ingredient requests)
  if (parsed.action === 'add' && parsed.items && parsed.items.length > 0) {
    console.log(`[CART-TEST] Multiple items detected:`, parsed.items.length);
    parsed.items.forEach((item, itemIndex) => {
      const cartItem = createCartItem({
        action: 'add',
        item: item,
        message: message
      });
      console.log(`[CART-TEST] Item ${itemIndex + 1}:`, cartItem?.name);
    });
  }
  // Handle single item
  else if (parsed.action === 'add' && parsed.item) {
    const cartItem = createCartItem(parsed);
    console.log(`[CART-TEST] Cart item created:`, cartItem);
  }
  
  console.log('---');
});

export default {};