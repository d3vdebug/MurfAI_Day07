// Chat message parser service to extract cart operations from agent messages

import { CartItem } from '@/types/cart';

export interface ParsedCartMessage {
    action: 'add' | 'remove' | 'show' | 'clear' | 'none';
    item?: {
        name?: string;
        id?: string;
        quantity?: number;
        price?: number;
        category?: string;
    };
    items?: Array<{
        name?: string;
        id?: string;
        quantity?: number;
        price?: number;
        category?: string;
    }>;
    total?: number;
    message?: string;
}

// Regex patterns to match different cart-related phrases
const PATTERNS = {
    // Add item patterns - Updated to match agent responses like "✅ Added 1x Rice to your cart"
    addItem: [
        /[✅✔️]?\s*(?:added|add|put|include)[^\d]*(\d+)?\s*(?:x\s*)?(.+?)(?:\s+(?:to|from|in)\s+(?:my\s+)?cart|\s+each|$)/i,
        /(?:need|want|get)[^\d]*(\d+)?\s*(?:x\s*)?(.+?)(?:\s+(?:to|from|in)\s+(?:my\s+)?cart|$)/i,
        /(\d+)?\s*(?:x\s*)?(.+?)\s+(?:to|from|in)\s+(?:my\s+)?cart/i,
        // New pattern specifically for agent format: "Added 1x ItemName to your cart"
        /[✅✔️]?\s*added\s+(\d+)?\s*x\s*(.+?)\s+to\s+(?:my\s+)?cart/i,
        // Additional patterns for different agent message formats
        /(?:adding|adding\s+(\d+)?\s*(?:x\s*)?(.+?)\s+to\s+cart)/i,
        /(?:here'?s|here\s+is)\s+(.+?)(?:\s+(?:for|to)\s+(?:the\s+)?cart|$)/i,
        /(?:don'?t\s+forget|remember)\s+(.+?)(?:\s+in\s+(?:the\s+)?cart|$)/i,
        // Conversational patterns - items mentioned in context that should be added
        /(?:perfect\s+for|great\s+choice|excellent| wonderful\s+choice).*?(basmati\s+rice|rice|turmeric|onions|milk|dal|ghee|cumin|tomatoes|garlic|ginger|samosa|dosa|lassi|chai|coke)/i,
        /(?:aromatic\s+spices| ingredients| items| things).*?(basmati\s+rice|rice|turmeric|onions|milk|dal|ghee|cumin|tomatoes|garlic|ginger|samosa|dosa|lassi|chai|coke)/i,
        /(?:perhaps\s+some|maybe\s+some|how\s+about)\s+(basmati\s+rice|rice|turmeric|onions|milk|dal|ghee|cumin|tomatoes|garlic|ginger|samosa|dosa|lassi|chai|coke)/i,
        // Ingredient patterns - detect when user wants ingredients for a dish
        /(?:ingredients?\s+for|items?\s+for|things?\s+for)\s+(biryani|biryani_bowl)/i,
    ],

    // Remove item patterns - Enhanced with better Hindi/English support
    removeItem: [
        /(?:removed|remove|delete|take\s+out|unadd|take\s+away)[^\d]*(\d+)?\s*(?:x\s*)?(.+?)(?:\s+from\s+(?:my\s+)?cart|$)/i,
        /(?:don'?t|not\s+want|without)\s+(.+?)(?:\s+in\s+(?:my\s+)?cart|$)/i,
        /(?:remove|delete)\s+(.+?)(?:\s+entirely|\s+completely)?(?:\s+from\s+(?:my\s+)?cart)?/i,
        // Enhanced patterns for partial removal
        /(?:remove|delete)\s+(\d+)?\s*(?:x\s*)?(.+?)(?:\s+from\s+(?:my\s+)?cart|\s+only)?/i,
        // Pattern for removing by Hindi names
        /(?:haldi|turmeric|chawal|rice|pyaaz|onions|jeera|cumin|adrak|ginger)/i,
    ],

    // Price patterns
    price: [
        /₹(\d+(?:\.\d{2})?)/g,
        /(\d+(?:\.\d{2})?)\s*rupees?/gi,
        /(\d+(?:\.\d{2})?)\s*INR/gi,
    ],

    // Quantity patterns
    quantity: [
        /(\d+)\s*(?:x|times)/gi,
        /(?:x\s*)?(\d+)/g,
    ],

    // Cart total patterns
    cartTotal: [
        /cart\s+total[:\s]+₹?(\d+(?:\.\d{2})?)/i,
        /total[:\s]+₹?(\d+(?:\.\d{2})?)/i,
        /₹?(\d+(?:\.\d{2})?)\s+total/i,
    ],
};

// Extract item name from various patterns
function extractItemName(text: string): string | null {
    // Common food items for fallback matching
    const commonItems: Record<string, string[]> = {
        'basmati_rice': ['basmati rice', 'rice', 'chawal'],
        'turmeric': ['turmeric', 'haldi', 'turmeric powder'],
        'onions': ['onions', 'onion', 'pyaaz'],
        'milk': ['milk', 'doodh'],
        'dal': ['dal', 'lentils', 'toor dal', 'moong dal', 'masoor dal'],
        'ghee': ['ghee'],
        'cumin': ['cumin', 'jeera', 'cumin seeds'],
        'garam_masala': ['garam masala', 'garam'],
        'tomatoes': ['tomatoes', 'tomato'],
        'garlic': ['garlic', 'lehsun'],
        'ginger': ['ginger', 'adrak'],
        'biryani': ['biryani', 'chicken biryani'],
        'samosa': ['samosa'],
        'dosa': ['dosa', 'masala dosa'],
        'lassi': ['lassi', 'mango lassi'],
        'chai': ['chai', 'masala chai'],
        'coke': ['coke', 'cola'],
        'paneer': ['paneer', 'cottage cheese'],
        'chicken': ['chicken', 'murgh'],
        'potatoes': ['potatoes', 'potato', 'aloo'],
        'spinach': ['spinach', 'palak'],
        'yogurt': ['yogurt', 'curd', 'dahi'],
        'bread': ['bread'],
        'butter': ['butter', 'makhan'],
        'eggs': ['eggs', 'egg', 'anda'],
    };

    const lowerText = text.toLowerCase();

    // CRITICAL FIX: Ignore "ingredients for [Dish]" patterns to prevent adding the dish itself
    // e.g. "added ingredients for biryani" should NOT add "biryani"
    if (/(?:ingredients|items|things)\s+for\s+/i.test(lowerText)) {
        return null;
    }

    // Direct match
    for (const [key, aliases] of Object.entries(commonItems)) {
        for (const alias of aliases) {
            if (lowerText.includes(alias)) {
                return alias;
            }
        }
    }

    // Extract quoted items
    const quoted = text.match(/\"([^\"]+)\"|'([^']+)'/);
    if (quoted) {
        return quoted[1] || quoted[2];
    }

    // Extract items after "add", "remove", "added", etc.
    const actionMatch = text.match(/(?:add|remove|put|include|need|want|get|take|without|added|adding)[^a-zA-Z]*([^,.]+?)(?:\s+(?:to|from|in|without|each|x\s*\d+)|\s*$)/i);
    if (actionMatch && actionMatch[1]) {
        return actionMatch[1].trim();
    }

    // Extract from patterns like "1x Rice" or "x2 Onions"
    const quantityMatch = text.match(/(?:^|\s)(\d+)?\s*x\s*([^,.\s]+)(?:\s+(?:to|from|in|my|cart|each|$))/i);
    if (quantityMatch && quantityMatch[2]) {
        return quantityMatch[2].trim();
    }

    // Extract from patterns like "here's rice for the cart" or "don't forget onions"
    const contextualMatch = text.match(/(?:here'?s|here\s+is|don'?t\s+forget|remember)\s+(.+?)(?:\s+(?:for|to|in)\s+(?:the\s+)?cart|$)/i);
    if (contextualMatch && contextualMatch[1]) {
        return contextualMatch[1].trim();
    }

    // Extract from remove patterns - special handling for Hindi names
    const removeMatch = text.match(/(?:remove|delete|take\s+away)[^\w]*([\w\s]+?)(?:\s|$|\.|\!)/i);
    if (removeMatch && removeMatch[1]) {
        const itemName = removeMatch[1].trim();
        // Check if this matches any known items
        for (const [key, aliases] of Object.entries(commonItems)) {
            for (const alias of aliases) {
                if (itemName.toLowerCase().includes(alias) || alias.includes(itemName.toLowerCase()) || 
                    itemName.toLowerCase() === alias) {
                    return alias;
                }
            }
        }
        return itemName;
    }

    // Extract from conversational patterns like "perfect for basmati rice" or "perhaps some onions"
    const conversationalMatch = text.match(/(?:perfect\s+for|great\s+choice|excellent| wonderful\s+choice|aromatic\s+spices| ingredients| items| things|perhaps\s+some|maybe\s+some|how\s+about)[^\w]*([\w\s]+?)(?:\s|$|\?|\.|\!)/i);
    if (conversationalMatch && conversationalMatch[1]) {
        const itemName = conversationalMatch[1].trim();
        // Check if this matches any known items
        for (const [key, aliases] of Object.entries(commonItems)) {
            for (const alias of aliases) {
                if (itemName.toLowerCase().includes(alias) || alias.includes(itemName.toLowerCase())) {
                    return alias;
                }
            }
        }
        return itemName;
    }

    return null;
}

// Extract quantity from text
function extractQuantity(text: string): number {
    const matches = [...text.matchAll(PATTERNS.quantity[0])];
    if (matches.length > 0) {
        const quantity = parseInt(matches[0][1]);
        if (quantity > 0 && quantity <= 100) {
            return quantity;
        }
    }

    // Default quantities based on context
    if (/grams?|kg|liters?|ml/i.test(text)) {
        return 1; // Assume 1 unit for packaged items
    }

    return 1; // Default to 1
}

// Extract price from text
function extractPrice(text: string): number | null {
    const matches = [...text.matchAll(PATTERNS.price[0])];
    if (matches.length > 0) {
        const price = parseFloat(matches[0][1]);
        if (price > 0 && price <= 1000) {
            return price;
        }
    }
    return null;
}

// Map item names to catalog IDs and categories
function mapItemToCatalog(itemName: string): { id: string; category: string } | null {
    const mappings: Record<string, { id: string; category: string }> = {
        'basmati rice': { id: 'basmati_rice', category: 'indian_groceries' },
        'rice': { id: 'basmati_rice', category: 'indian_groceries' },
        'chawal': { id: 'basmati_rice', category: 'indian_groceries' },
        'turmeric': { id: 'turmeric_powder', category: 'indian_groceries' },
        'haldi': { id: 'turmeric_powder', category: 'indian_groceries' },
        'turmeric powder': { id: 'turmeric_powder', category: 'indian_groceries' },
        'onions': { id: 'onions', category: 'indian_groceries' },
        'onion': { id: 'onions', category: 'indian_groceries' },
        'pyaaz': { id: 'onions', category: 'indian_groceries' },
        'milk': { id: 'milk', category: 'beverages_dairy' },
        'doodh': { id: 'milk', category: 'beverages_dairy' },
        'toor dal': { id: 'toor_dal', category: 'indian_groceries' },
        'dal': { id: 'toor_dal', category: 'indian_groceries' },
        'moong dal': { id: 'moong_dal', category: 'indian_groceries' },
        'masoor dal': { id: 'masoor_dal', category: 'indian_groceries' },
        'ghee': { id: 'ghee', category: 'indian_groceries' },
        'cumin': { id: 'cumin_seeds', category: 'indian_groceries' },
        'jeera': { id: 'cumin_seeds', category: 'indian_groceries' },
        'cumin seeds': { id: 'cumin_seeds', category: 'indian_groceries' },
        'garam masala': { id: 'garam_masala', category: 'indian_groceries' },
        'garam': { id: 'garam_masala', category: 'indian_groceries' },
        'tomatoes': { id: 'tomatoes', category: 'indian_groceries' },
        'tomato': { id: 'tomatoes', category: 'indian_groceries' },
        'garlic': { id: 'garlic', category: 'fresh_produce' },
        'lehsun': { id: 'garlic', category: 'fresh_produce' },
        'ginger': { id: 'ginger', category: 'fresh_produce' },
        'adrak': { id: 'ginger', category: 'fresh_produce' },
        'biryani': { id: 'biryani_bowl', category: 'snacks_fastfood' },
        'chicken biryani': { id: 'biryani_bowl', category: 'snacks_fastfood' },
        'samosa': { id: 'samosa', category: 'snacks_fastfood' },
        'dosa': { id: 'dosa', category: 'snacks_fastfood' },
        'masala dosa': { id: 'dosa', category: 'snacks_fastfood' },
        'lassi': { id: 'lassi', category: 'beverages_dairy' },
        'mango lassi': { id: 'mango_lassi', category: 'beverages_dairy' },
        'chai': { id: 'masala_chai', category: 'beverages_dairy' },
        'masala chai': { id: 'masala_chai', category: 'beverages_dairy' },
        'coke': { id: 'coke', category: 'beverages_dairy' },
        'cola': { id: 'coke', category: 'beverages_dairy' },
        'paneer': { id: 'paneer', category: 'beverages_dairy' },
        'cottage cheese': { id: 'paneer', category: 'beverages_dairy' },
        'chicken': { id: 'chicken', category: 'meat_seafood' },
        'murgh': { id: 'chicken', category: 'meat_seafood' },
        'potatoes': { id: 'potatoes', category: 'fresh_produce' },
        'potato': { id: 'potatoes', category: 'fresh_produce' },
        'aloo': { id: 'potatoes', category: 'fresh_produce' },
        'spinach': { id: 'spinach', category: 'fresh_produce' },
        'palak': { id: 'spinach', category: 'fresh_produce' },
        'yogurt': { id: 'yogurt', category: 'beverages_dairy' },
        'curd': { id: 'yogurt', category: 'beverages_dairy' },
        'dahi': { id: 'yogurt', category: 'beverages_dairy' },
        'bread': { id: 'bread', category: 'bakery' },
        'butter': { id: 'butter', category: 'beverages_dairy' },
        'makhan': { id: 'butter', category: 'beverages_dairy' },
        'eggs': { id: 'eggs', category: 'beverages_dairy' },
        'egg': { id: 'eggs', category: 'beverages_dairy' },
        'anda': { id: 'eggs', category: 'beverages_dairy' },
    };

    const normalizedName = itemName.toLowerCase().trim();
    
    // Direct lookup first
    const directMatch = mappings[normalizedName];
    if (directMatch) {
        return directMatch;
    }
    
    // Fuzzy matching for partial matches
    for (const [key, mapping] of Object.entries(mappings)) {
        // Check if item name contains any of the mapped aliases or vice versa
        if (normalizedName.includes(key) || key.includes(normalizedName) ||
            (mapping.id && normalizedName.includes(mapping.id.replace('_', ' '))) ||
            (mapping.category && normalizedName.includes(mapping.category.replace('_', ' ')))) {
            return mapping;
        }
        
        // Special case for Hindi names that might not be in the main mapping
        if (itemName.toLowerCase().includes('haldi') && normalizedName.includes('turmeric')) {
            return { id: 'turmeric_powder', category: 'indian_groceries' };
        }
        if (itemName.toLowerCase().includes('chawal') && normalizedName.includes('rice')) {
            return { id: 'basmati_rice', category: 'indian_groceries' };
        }
        if (itemName.toLowerCase().includes('pyaaz') && normalizedName.includes('onion')) {
            return { id: 'onions', category: 'indian_groceries' };
        }
        if (itemName.toLowerCase().includes('jeera') && normalizedName.includes('cumin')) {
            return { id: 'cumin_seeds', category: 'indian_groceries' };
        }
        if (itemName.toLowerCase().includes('adrak') && normalizedName.includes('ginger')) {
            return { id: 'ginger', category: 'fresh_produce' };
        }
    }
    
    return null;
}

// Main parsing function
export function parseCartMessage(message: string): ParsedCartMessage {
    try {
        const lowerMessage = message.toLowerCase();

        // 1. Check for bulleted lists (Highest Priority)
        const bulletMatches = [...message.matchAll(/(?:^|\n)\s*[•\-*]\s*(?:(\d+)\s*x\s*)?([^\n(]+)(?:\s*\(.*?\))?/g)];

        if (bulletMatches.length > 0 && (
            lowerMessage.includes('added') ||
            lowerMessage.includes('ingredients') ||
            lowerMessage.includes('reordered') ||
            lowerMessage.includes('cart contains')
        )) {

            if (lowerMessage.includes('added') || lowerMessage.includes('reordered')) {
                const items = bulletMatches.map(match => {
                    const quantity = match[1] ? parseInt(match[1]) : 1;
                    const rawItemName = match[2].trim();
                    // Use a simpler extraction for bullet points to avoid over-parsing
                    let itemName = rawItemName;
                    // Try to map to catalog
                    const catalogInfo = mapItemToCatalog(itemName);

                    return {
                        name: itemName,
                        id: catalogInfo?.id || itemName.toLowerCase().replace(/\s+/g, '_'),
                        quantity,
                        category: catalogInfo?.category || 'uncategorized',
                    };
                });

                if (items.length > 0) {
                    return {
                        action: 'add',
                        items,
                        message,
                    };
                }
            }
        }

        // 2. Check for Comma-Separated Lists (Secondary Priority)
        // e.g. "Added rice, dal, and onions"
        if (lowerMessage.includes('added') || lowerMessage.includes('adding')) {
            // Extract the part after "added"
            const afterAdded = lowerMessage.split(/added|adding/)[1];
            if (afterAdded) {
                // Split by comma or 'and'
                const potentialItems = afterAdded.split(/,|and/).map(s => s.trim()).filter(s => s.length > 2);

                // Filter for valid items only
                const validItems = potentialItems.map(s => {
                    // Clean up the string
                    const cleanName = s.replace(/^(?:the|a|an|some)\s+/i, '').replace(/[.!]+$/, '');
                    const catalogInfo = mapItemToCatalog(cleanName);
                    if (catalogInfo) {
                        return {
                            name: cleanName,
                            id: catalogInfo.id,
                            quantity: 1,
                            category: catalogInfo.category
                        };
                    }
                    return null;
                }).filter((item): item is NonNullable<typeof item> => item !== null);

                if (validItems.length > 1) { // Only if we found multiple items
                    return {
                        action: 'add',
                        items: validItems,
                        message
                    };
                }
            }
        }

        // 3. Check for single add item patterns
        for (const pattern of PATTERNS.addItem) {
            const match = message.match(pattern);
            if (match) {
                const itemName = extractItemName(match[0]);
                if (itemName) {
                    const quantity = extractQuantity(match[0]);
                    const price = extractPrice(message);
                    const catalogInfo = mapItemToCatalog(itemName);

                    return {
                        action: 'add',
                        item: {
                            name: itemName,
                            id: catalogInfo?.id,
                            quantity,
                            price: price || undefined,
                            category: catalogInfo?.category,
                        },
                        message,
                    };
                }
            }
        }

        // Check for remove item patterns
        for (const pattern of PATTERNS.removeItem) {
            const match = message.match(pattern);
            if (match) {
                const itemName = extractItemName(match[0]);
                if (itemName) {
                    const quantity = match[1] ? parseInt(match[1]) : undefined;
                    const catalogInfo = mapItemToCatalog(itemName);

                    return {
                        action: 'remove',
                        item: {
                            name: itemName,
                            id: catalogInfo?.id,
                            quantity,
                            category: catalogInfo?.category,
                        },
                        message,
                    };
                }
            }
        }

        // Check for cart total
        for (const pattern of PATTERNS.cartTotal) {
            const match = message.match(pattern);
            if (match) {
                const total = parseFloat(match[1]);
                return {
                    action: 'show',
                    total,
                    message,
                };
            }
        }

        // Check for cart clear
        if (/clear\s+(?:my\s+)?cart|empty\s+(?:my\s+)?cart|remove\s+all/i.test(lowerMessage)) {
            return {
                action: 'clear',
                message,
            };
        }

        // Check for show cart
        if (/what'?s?\s+(?:in\s+)?(?:my\s+)?cart|show\s+(?:my\s+)?cart|cart\s+(?:contents|items)/i.test(lowerMessage)) {
            return {
                action: 'show',
                message,
            };
        }

        return {
            action: 'none',
            message,
        };
    } catch (error) {
        console.error('[CART-PARSER] Error parsing message:', error);
        return {
            action: 'none',
            message,
        };
    }
}

// Convert parsed message to CartItem
export function createCartItem(parsedMessage: ParsedCartMessage): CartItem | null {
    if (!parsedMessage.item || !parsedMessage.item.id || !parsedMessage.item.name) {
        return null;
    }

    // Default prices for known items (in a real app, this would come from the backend)
    const defaultPrices: Record<string, number> = {
        'basmati_rice': 746.17,
        'turmeric_powder': 331.17,
        'onions': 248.17,
        'milk': 248.17,
        'toor_dal': 538.67,
        'moong_dal': 497.17,
        'masoor_dal': 455.67,
        'ghee': 1078.17,
        'cumin_seeds': 289.67,
        'garam_masala': 497.17,
        'tomatoes': 289.67,
        'garlic': 123.67,
        'ginger': 165.17,
        'biryani_bowl': 746.17,
        'samosa': 165.17,
        'dosa': 414.17,
        'lassi': 331.17,
        'mango_lassi': 372.67,
        'masala_chai': 248.17,
        'coke': 123.67,
        'paneer': 497.17,
        'chicken': 829.17,
        'potatoes': 206.67,
        'spinach': 123.67,
        'yogurt': 206.67,
        'bread': 248.17,
        'butter': 414.17,
        'eggs': 331.17,
    };

    return {
        id: parsedMessage.item.id,
        name: parsedMessage.item.name,
        price: parsedMessage.item.price || defaultPrices[parsedMessage.item.id] || 0,
        quantity: parsedMessage.item.quantity || 1,
        unit: 'piece', // Default unit
        category: parsedMessage.item.category || 'uncategorized',
        tags: [],
        description: `${parsedMessage.item.name} added to cart`,
    };
}