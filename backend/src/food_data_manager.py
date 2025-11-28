import json
import os
import logging
from datetime import datetime
from typing import List, Dict, Optional, Any
from dataclasses import dataclass, asdict
import time

logger = logging.getLogger("agent")


@dataclass
class CartItem:
    item_id: str
    name: str
    price: float
    quantity: int
    category: str
    tags: List[str]


@dataclass
class OrderItem:
    item_id: str
    name: str
    price: float
    quantity: int
    category: str


@dataclass
class Order:
    order_id: str
    items: List[OrderItem]
    total_amount: float
    status: str
    order_type: str
    created_at: datetime
    updated_at: datetime
    customer_info: Optional[Dict[str, str]] = None
    notes: Optional[str] = None


class FoodDataManager:
    """JSON-based data manager for Food & Grocery Ordering Agent."""
    
    def __init__(self):
        self.catalog_path = os.path.join(os.path.dirname(__file__), 'food_catalog.json')
        self.orders_path = os.path.join(os.path.dirname(__file__), 'order_history.json')
        self.catalog = None
        self.orders_data = None
        self._load_data()
    
    def _load_data(self):
        """Load catalog and orders data from JSON files."""
        try:
            # Load catalog
            with open(self.catalog_path, 'r') as f:
                self.catalog = json.load(f)
            
            # Load orders
            if os.path.exists(self.orders_path):
                with open(self.orders_path, 'r') as f:
                    self.orders_data = json.load(f)
            else:
                self.orders_data = {"orders": [], "last_order_id": 0}
                self._save_orders()
            
            print("[OK] Food data loaded successfully")
            
        except Exception as e:
            print(f"[ERROR] Failed to load food data: {e}")
            raise
    
    def _save_orders(self):
        """Save orders data to JSON file."""
        try:
            with open(self.orders_path, 'w') as f:
                json.dump(self.orders_data, f, indent=2, default=str)
        except Exception as e:
            print(f"[ERROR] Failed to save orders: {e}")
            raise
    
    def search_catalog(self, query: str, category: Optional[str] = None) -> List[Dict]:
        """Search catalog items by name or tags."""
        results = []
        query_lower = query.lower().strip()
        
        # Split multi-word queries and search for items that match ANY word
        query_words = query_lower.split()
        
        for cat_name, cat_data in self.catalog['categories'].items():
            if category and cat_name != category:
                continue
                
            for item in cat_data['items']:
                item_name_lower = item['name'].lower()
                item_tags_lower = [tag.lower() for tag in item.get('tags', [])]
                
                # Check if any query word matches item name or tags
                match_found = False
                for query_word in query_words:
                    # Handle plurals for each word
                    word_variations = [query_word]
                    if query_word.endswith('s') and len(query_word) > 3:
                        word_variations.append(query_word[:-1])  # Remove 's' for plurals
                    if not query_word.endswith('s') and len(query_word) > 2:
                        word_variations.append(query_word + 's')  # Add 's' for singular to plural
                    
                    # Check name and tags for any variation
                    if any(word_var in item_name_lower for word_var in word_variations):
                        match_found = True
                        break
                    if any(any(word_var in tag for word_var in word_variations) for tag in item_tags_lower):
                        match_found = True
                        break
                
                if match_found:
                    item_copy = item.copy()
                    item_copy['category'] = cat_name
                    results.append(item_copy)
        
        return results
    
    def get_item_by_id(self, item_id: str) -> Optional[Dict]:
        """Get item details by ID."""
        for cat_name, cat_data in self.catalog['categories'].items():
            for item in cat_data['items']:
                if item['id'] == item_id:
                    item_copy = item.copy()
                    item_copy['category'] = cat_name
                    return item_copy
        return None
    
    def get_items_by_tags(self, tags: List[str]) -> List[Dict]:
        """Get items that match any of the provided tags."""
        results = []
        for cat_name, cat_data in self.catalog['categories'].items():
            for item in cat_data['items']:
                if any(tag in item.get('tags', []) for tag in tags):
                    item_copy = item.copy()
                    item_copy['category'] = cat_name
                    results.append(item_copy)
        return results
    
    def get_ingredients_for_recipe(self, recipe_query: str) -> List[Dict]:
        """Get ingredients for a recipe request."""
        query_lower = recipe_query.lower()
        
        # Direct recipe lookup
        for recipe_name, item_ids in self.catalog['recipes'].items():
            if query_lower in recipe_name:
                ingredients = []
                for item_id in item_ids:
                    item = self.get_item_by_id(item_id)
                    if item:
                        ingredients.append(item)
                return ingredients
        
        # Fuzzy matching for common requests
        fuzzy_mappings = {
            "sandwich": ["bread_white", "peanut_butter"],
            "pasta": ["pasta_spaghetti", "tomato_sauce"],
            "breakfast": ["bread_white", "eggs_large", "milk_whole"],
            "snack": ["potato_chips", "chocolate_bars"],
            "healthy": ["bananas", "apples_gala", "bottled_water"]
        }
        
        for keyword, item_ids in fuzzy_mappings.items():
            if keyword in query_lower:
                ingredients = []
                for item_id in item_ids:
                    item = self.get_item_by_id(item_id)
                    if item:
                        ingredients.append(item)
                return ingredients
        
        return []
    
    def create_order(self, items: List[CartItem], order_type: str = "grocery") -> str:
        """Create a new order and save to JSON."""
        try:
            # Generate new order ID
            self.orders_data["last_order_id"] += 1
            order_id = f"ORD{self.orders_data['last_order_id']:04d}"
            
            # Calculate total
            total = sum(item.price * item.quantity for item in items)
            
            # Create order items
            order_items = []
            for cart_item in items:
                order_items.append(OrderItem(
                    item_id=cart_item.item_id,
                    name=cart_item.name,
                    price=cart_item.price,
                    quantity=cart_item.quantity,
                    category=cart_item.category
                ))
            
            # Create order
            order = Order(
                order_id=order_id,
                items=order_items,
                total_amount=total,
                status="received",
                order_type=order_type,
                created_at=datetime.utcnow(),
                updated_at=datetime.utcnow()
            )
            
            # Convert to dict and add to orders
            order_dict = asdict(order)
            order_dict['created_at'] = order.created_at.isoformat()
            order_dict['updated_at'] = order.updated_at.isoformat()
            
            self.orders_data["orders"].append(order_dict)
            self._save_orders()
            
            print(f"[OK] Order {order_id} created successfully")
            return order_id
            
        except Exception as e:
            print(f"[ERROR] Failed to create order: {e}")
            raise
    
    def update_order_status(self, order_id: str, new_status: str) -> bool:
        """Update order status."""
        try:
            for order in self.orders_data["orders"]:
                if order["order_id"] == order_id:
                    order["status"] = new_status
                    order["updated_at"] = datetime.utcnow().isoformat()
                    self._save_orders()
                    print(f"[OK] Order {order_id} status updated to {new_status}")
                    return True
            
            print(f"[WARNING] Order {order_id} not found")
            return False
            
        except Exception as e:
            print(f"[ERROR] Failed to update order status: {e}")
            return False
    
    def get_order_by_id(self, order_id: str) -> Optional[Dict]:
        """Get order details by ID."""
        for order in self.orders_data["orders"]:
            if order["order_id"] == order_id:
                return order
        return None
    
    def get_latest_order(self) -> Optional[Dict]:
        """Get the most recent order."""
        if not self.orders_data["orders"]:
            return None
        return self.orders_data["orders"][-1]
    
    def get_all_orders(self) -> List[Dict]:
        """Get all orders."""
        return self.orders_data["orders"]
    
    def get_orders_by_type(self, order_type: str) -> List[Dict]:
        """Get orders by type."""
        return [order for order in self.orders_data["orders"] 
                if order.get("order_type") == order_type]
    
    def advance_order_status(self, order_id: str) -> Optional[str]:
        """Advance order status through the pipeline."""
        status_flow = ["received", "confirmed", "being_prepared", "out_for_delivery", "delivered"]
        
        current_order = self.get_order_by_id(order_id)
        if not current_order:
            return None
        
        current_status = current_order["status"]
        if current_status in status_flow:
            current_index = status_flow.index(current_status)
            if current_index < len(status_flow) - 1:
                new_status = status_flow[current_index + 1]
                self.update_order_status(order_id, new_status)
                return new_status
        
        return current_status  # Already delivered
    
    def get_customer_order_history(self) -> List[Dict]:
        """Get all orders for the customer."""
        return sorted(self.orders_data["orders"], 
                     key=lambda x: x.get("created_at", ""), reverse=True)
    
    def search_orders_by_item(self, item_name: str) -> List[Dict]:
        """Search orders by item name."""
        results = []
        item_name_lower = item_name.lower()
        
        for order in self.orders_data["orders"]:
            for order_item in order.get("items", []):
                if item_name_lower in order_item["name"].lower():
                    results.append(order)
                    break
        
        return results


# Initialize food data manager
food_data_manager = FoodDataManager()