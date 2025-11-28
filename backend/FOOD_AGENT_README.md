# GoGrosary - Indian Food & Grocery Ordering Voice Agent 🇮🇳

A comprehensive voice-powered Indian food and grocery ordering system built with LiveKit Agents and Python. This intelligent assistant helps users browse authentic Indian groceries, order regional foods, and track deliveries through natural voice conversations in both Hindi and English.

## 🍛 Features

### Primary Goals (MVP) ✅
- **Authentic Indian Catalog**: Traditional spices, dals, rice, and regional ingredients
- **Smart Recipe Shopping**: "Get me ingredients for dal tadka" - automatically adds all needed spices and ingredients
- **Regional Food Support**: North Indian, South Indian, and global fast food options
- **English-Only Interface**: Natural English conversation with Indian cultural understanding
- **Voice-Friendly Cart Management**: Add, remove, and update items with quantities
- **Order Placement**: Save complete orders to JSON files with timestamps and tracking

### Advanced Features ✅
- **Mock Order Tracking**: Real-time status updates (received → confirmed → prepared → delivery → delivered)
- **Order History**: Access previous orders and search by Indian items ("Pehle kya order kiya tha?")
- **Smart Reordering**: "Mere usual groceries" - rebuild carts from past orders
- **Multiple Order Types**: Support for grocery, restaurant, and mixed orders
- **Cultural Understanding**: Familiar with Indian brands, festivals, and cooking techniques

## 📂 Project Structure

```
backend/src/
├── agent.py              # Main voice agent (Priya from GoGrosary)
├── food_data_manager.py  # JSON-based data operations
├── food_catalog.json     # Indian food catalog with 31+ items
├── order_history.json    # Order storage and tracking
└── test_food_agent.py    # Comprehensive test suite
```

## 🛍️ Indian Catalog Categories

### Indian Groceries & Staples (12 items)
- **Rice & Grains**: Basmati Rice (India Gate)
- **Dals**: Toor Dal, Moong Dal, Masoor Dal (Tata Sampann)
- **Spices & Masalas**: Turmeric (Haldi), Red Chili Powder (Lal Mirch), Garam Masala (MDH), Cumin Seeds (Jeera)
- **Pantry**: Atta Flour (Aashirvaad), Pure Ghee (Amul)
- **Vegetables**: Fresh Onions, Tomatoes

### Snacks & Fast Food (8 items)
- **Indian Street Food**: Samosa, Pav Bhaji, Mixed Pakora
- **Regional Specialties**: Chicken Biryani, Masala Dosa
- **Global Fast Food**: Pizza, Chicken Burger, Maggie Noodles

### Beverages & Dairy (5 items)
- **Traditional Drinks**: Sweet Lassi, Masala Chai, Mango Lassi (Amul)
- **Modern Beverages**: Fresh Milk, Coca Cola

### Fresh Produce (6 items)
- **Fresh Spices**: Ginger, Garlic, Green Chilies, Coriander
- **Common Vegetables**: Potatoes, Bananas

## 🎯 Intelligent Indian Features

### Recipe Mapping
The agent recognizes Hindi and English recipe requests and maps them to authentic ingredient combinations:

- **"Dal tadka"** → Toor Dal + Turmeric + Cumin + Red Chili + Garlic + Ghee
- **"Biryani"** → Basmati Rice + Chicken + Garam Masala + Turmeric + Onions
- **"Roti"** → Atta Flour + Ghee
- **"Masala chai"** → Masala Chai + Milk + Sugar
- **"Rajma"** → Masoor Dal + Red Chili + Garam Masala + Onions + Tomatoes

### Voice Conversation Examples

#### Shopping Flow (English with Indian Context)
```
User: "I need ingredients for dal tadka"
Priya: "I'll add dal tadka ingredients to your cart."
Priya: "Added 1x Toor Dal (₹538.67), 1x Turmeric Powder (₹331.17), 1x Cumin Seeds (₹289.67)"
Priya: "Total added: ₹1159.51"

User: "What's in my cart?"
Priya: "Your cart contains 3 items:
• 1x Toor Dal - ₹538.67 (Indian Groceries)
• 1x Turmeric Powder - ₹331.17 (Indian Groceries) 
• 1x Cumin Seeds - ₹289.67 (Indian Groceries)
Cart Total: ₹1159.51"

User: "That's all, place my order"
Priya: "🎉 Order successfully placed! Your order ID is ORD0004. You can ask 'Where is my order?'"
```

#### Order Tracking
```
User: "Where is my order?"
Priya: "Order ORD0004 Status: Confirmed
Your order has been confirmed and is being prepared.
Order Total: ₹1159.51
Order Type: Grocery"
```

#### Order History
```
User: "What did I order last time?"
Priya: "Your most recent order (ORD0004):
Status: Confirmed
Total: ₹1159.51
Items:
• 1x Toor Dal
• 1x Turmeric Powder  
• 1x Cumin Seeds"
```

## 🚀 Getting Started

### Prerequisites
- Python 3.9+
- LiveKit Cloud account (for voice processing)
- Required dependencies installed

### Installation & Setup

1. **Install Dependencies**
   ```bash
   cd backend
   uv sync
   ```

2. **Environment Setup**
   ```bash
   # Copy environment template
   cp .env.example .env.local
   
   # Add your LiveKit credentials to .env.local
   LIVEKIT_URL=your_livekit_url
   LIVEKIT_API_KEY=your_api_key
   LIVEKIT_API_SECRET=your_api_secret
   ```

3. **Download Models** (First time only)
   ```bash
   uv run python src/agent.py download-files
   ```

### Running the Agent

#### Console Mode (Testing)
```bash
cd backend
uv run python src/agent.py console
```

#### Development Mode (With Frontend)
```bash
cd backend
uv run python src/agent.py dev
```

#### Production Mode
```bash
cd backend
uv run python src/agent.py start
```

### Testing the System

Run the comprehensive test suite:
```bash
cd backend
python test_food_agent.py
```

Expected output:
```
Starting Food & Grocery Ordering Agent Tests

Testing catalog loading...
Catalog loading test passed!
Testing search functionality...
Search functionality test passed!
Testing recipe ingredients...
Recipe ingredients test passed!
Testing cart management...
Cart management test passed!
Testing order creation...
[OK] Order ORD0004 created successfully
Order creation test passed!
Testing order tracking...
[OK] Order ORD0004 status updated to confirmed
Order tracking test passed!
Testing order history...
Order history test passed!

ALL TESTS PASSED!

============================================================
FOOD & GROCERY ORDERING CATALOG SUMMARY
============================================================

Indian Groceries & Staples (12 items):
   * Basmati Rice - ₹746.17
   * Toor Dal (Pigeon Peas) - ₹538.67
   * Moong Dal (Split Green Gram) - ₹497.17
   * Masoor Dal (Red Lentils) - ₹455.67
   * Turmeric Powder (Haldi) - ₹331.17
   * Red Chili Powder (Lal Mirch) - ₹372.67
   * Garam Masala - ₹497.17
   * Cumin Seeds (Jeera) - ₹289.67
   * Atta (Whole Wheat Flour) - ₹414.17
   * Pure Ghee - ₹1078.17
   * Onions - ₹248.17
   * Tomatoes - ₹289.67

Snacks & Fast Food (8 items):
   * Samosa - ₹165.17
   * Chicken Biryani - ₹746.17
   * Masala Dosa - ₹414.17
   * Pav Bhaji - ₹580.17
   * Margherita Pizza - ₹1078.17
   * Chicken Burger - ₹663.17
   * Instant Maggie Noodles - ₹206.67
   * Mixed Pakora - ₹414.17

Beverages & Dairy (5 items):
   * Sweet Lassi - ₹331.17
   * Masala Chai - ₹248.17
   * Mango Lassi - ₹372.67
   * Fresh Milk - ₹248.17
   * Coca Cola - ₹123.67

Fresh Produce (6 items):
   * Fresh Ginger - ₹165.17
   * Fresh Garlic - ₹123.67
   * Green Chilies - ₹165.17
   * Fresh Coriander - ₹123.67
   * Potatoes - ₹206.67
   * Bananas - ₹248.17

TOTAL ITEMS: 31
RECIPE MAPPINGS: 15
============================================================
```

## 🎙️ Voice Agent Capabilities

### Available Tools (Functions)
1. **`search_food_items`** - Find items by English names, tags, or categories
2. **`add_to_cart`** - Add Indian items with quantities
3. **`add_ingredients_for_recipe`** - Smart Indian recipe-based shopping
4. **`show_cart_contents`** - Display current cart with totals
5. **`remove_from_cart`** - Remove or update item quantities
6. **`place_order`** - Finalize cart and save to JSON
7. **`track_order`** - Check order status and delivery info
8. **`get_order_history`** - Access previous orders and patterns
9. **`reorder_previous`** - Rebuild carts from past orders

### Order Status Flow
1. **Received** → "Order received"
2. **Confirmed** → "Order confirmed"
3. **Being Prepared** → "Being prepared"
4. **Out for Delivery** → "Out for delivery"
5. **Delivered** → "Delivered"

## 💾 Data Persistence

### JSON File Structure
- **`food_catalog.json`**: Complete Indian product catalog with categories, prices, Hindi names
- **`order_history.json`**: All orders with status, items, totals, timestamps

### Indian Order Object Structure
```json
{
  "order_id": "ORD0004",
  "items": [
    {
      "item_id": "toor_dal",
      "name": "Toor Dal (Pigeon Peas)",
      "price": 538.67,
      "quantity": 1,
      "category": "indian_groceries"
    }
  ],
  "total_amount": 1159.51,
  "status": "confirmed",
  "order_type": "grocery",
  "created_at": "2025-11-27T15:25:15Z",
  "updated_at": "2025-11-27T15:25:15Z"
}
```

## 🔧 Customization

### Adding New Indian Products
Edit `food_catalog.json` to add items to categories:

```json
{
  "id": "new_item_id",
  "name": "New Product (Hindi Name)",
  "price": 497.17,
  "unit": "package",
  "brand": "Indian Brand",
  "size": "500g",
  "tags": ["spice", "masala", "indian"],
  "description": "Product description in English",
  "in_stock": true
}
```

### Adding Indian Recipe Mappings
Add new recipes to the `recipes` section:

```json
"my recipe name": ["ingredient1_id", "ingredient2_id"]
```

### Voice Customization
Modify the agent personality in `agent.py`:

```python
instructions="""
You are 'Priya', a caring Indian Food Assistant at GoGrosary...
"""
```

## 🎭 Cultural Features

### Indian Context Integration
- **Regional Understanding**: North vs South Indian preferences
- **Festival Foods**: Seasonal and festival-specific items
- **Brand Familiarity**: Indian brands like MDH, Everest, Amul, Aashirvaad
- **Cooking Techniques**: Understanding of Indian cooking methods
- **English Communication**: Natural English conversation with Indian cultural warmth

### Cultural Examples
```
Festival Season:
User: "What do I need for Diwali?"
Priya: "I can suggest some special Diwali items for you..."

Regional Preference:
User: "South Indian breakfast"
Priya: "I can add ingredients for dosa, idli, vada..."

Traditional Cooking:
User: "Home-style cooking"
Priya: "Let me get some authentic ingredients for traditional home cooking..."
```

## 📱 Integration Options

This Indian voice agent works with:
- **Indian Web Applications** (supporting Hindi/English)
- **Mobile Apps** (React Native, Flutter for Indian market)
- **Voice Assistants** (Google Assistant, Alexa with Hindi support)
- **Call Centers** (Indian customer service)
- **Regional Platforms** (Zomato, Swiggy integration)

## 🧪 Testing & Quality

The system includes comprehensive tests for:
- ✅ Indian catalog loading and structure
- ✅ Bilingual search functionality (Hindi/English tags)
- ✅ Indian recipe ingredient mapping
- ✅ Cart management with Indian items
- ✅ Order creation and persistence
- ✅ Order tracking and status updates
- ✅ Order history and search capabilities

## 🎯 Day 7 Challenge Completion

This GoGrosary implementation fulfills all requirements for the Food & Grocery Ordering Voice Agent challenge with Indian market focus:

### Primary Goals ✅
- [x] Indian food catalog in JSON format (31+ diverse items)
- [x] Intelligent understanding of Indian cuisine and quantities
- [x] Cart management with bilingual conversation tracking
- [x] Order placement with JSON file saving

### Advanced Goals ✅
- [x] Mock order tracking with Indian context
- [x] Order history access with Indian food preferences
- [x] Multiple concurrent order support (grocery/restaurant)
- [x] Smart reorder functionality from Indian cooking patterns
- [x] Budget/constraint-aware ordering for Indian preferences

## 🤝 Contributing

This project demonstrates advanced Indian voice agent development with:
- **LiveKit Agents** for voice processing
- **JSON-based persistence** for Indian food data
- **Natural Hindi-English language understanding** for food ordering
- **Cultural context awareness** for Indian cuisine
- **Test-driven development** for reliability

## 📄 License

MIT License - feel free to use and modify for your projects!

---

**Built with ❤️ for the Murf AI Voice Agents Challenge**
**Specifically customized for the Indian market with GoGrosary branding**

Ready to revolutionize Indian food ordering with voice! 🍛🎙️🇮🇳