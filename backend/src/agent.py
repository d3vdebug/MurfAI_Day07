import logging
import json
import os
from datetime import datetime
from typing import Annotated, Optional, List
from dataclasses import dataclass, asdict
import time

from dotenv import load_dotenv
from pydantic import Field
from livekit.agents import (
    Agent,
    AgentSession,
    JobContext,
    JobProcess,
    RoomInputOptions,
    WorkerOptions,
    cli,
    function_tool,
    RunContext,
)

# 🔌 PLUGINS
from livekit.plugins import murf, silero, google, deepgram, noise_cancellation
from livekit.plugins.turn_detector.multilingual import MultilingualModel

# Import our food data manager
from food_data_manager import (
    food_data_manager, 
    CartItem, 
    OrderItem, 
    Order,
    FoodDataManager
)

logger = logging.getLogger("agent")
# Load .env.local from the same directory as this script
env_path = os.path.join(os.path.dirname(__file__), '..', '.env.local')
load_dotenv(env_path)


@dataclass
class UserSession:
    """Holds the current user's shopping session state."""
    active_cart: List[CartItem] = None
    current_order_type: str = "grocery"  # grocery, restaurant, mixed
    customer_name: Optional[str] = None
    last_order_id: Optional[str] = None
    
    def __post_init__(self):
        if self.active_cart is None:
            self.active_cart = []


# Tool Functions

@function_tool
async def search_food_items(
    ctx: RunContext[UserSession],
    query: Annotated[str, Field(description="Search query for food items")],
    category: Annotated[Optional[str], Field(description="Specific category to search in")] = None
) -> str:
    """
    🔍 Search the food catalog for items matching the query.
    Call this when the user wants to browse or find specific items.
    """
    print(f"[INFO] SEARCHING: {query} in category: {category}")
    
    try:
        results = food_data_manager.search_catalog(query, category)
        
        if not results:
            return f"I couldn't find any items matching '{query}'. Try searching for something like 'rice', 'lentils', 'spices', 'vegetables', or 'milk'.\n\n💡 Tip: You can add items by saying things like 'add turmeric powder' or 'I need rice' and I'll find the right item for you!"
        
        # Format results for the agent
        response = f"🛒 I found {len(results)} items for '{query}':\n\n"
        for i, item in enumerate(results[:5], 1):  # Limit to 5 results
            response += f"{i}. **{item['name']}** - Rs.{item['price']:.2f} ({item['unit']})\n"
            response += f"   Description: {item['description']}\n\n"
        
        if len(results) > 5:
            response += f"... and {len(results) - 5} more items.\n\n"
        
        response += f"💡 To add any of these to your cart, just say 'add {results[0]['name'].lower()}' or 'I need {results[0]['name'].lower()}' and I'll add it for you!"
        
        return response
        
    except Exception as e:
        return f"Error searching catalog: {str(e)}"


@function_tool
async def add_to_cart(
    ctx: RunContext[UserSession],
    item_id: Annotated[str, Field(description="ID of the item to add, or item name to search for")],
    quantity: Annotated[int, Field(description="Quantity to add (default 1)")] = 1
) -> str:
    """
    🛒 Add an item to the user's cart.
    Call this when the user wants to add an item to their cart.
    Accepts both item IDs and item names for flexibility.
    """
    print(f"[INFO] ADDING TO CART: {item_id} x{quantity}")
    
    try:
        # First try to get item by exact ID
        item = food_data_manager.get_item_by_id(item_id)
        
        # If no exact ID match, search by name/tags
        if not item:
            print(f"[DEBUG] No exact ID match for '{item_id}', searching by name...")
            search_results = food_data_manager.search_catalog(item_id)
            
            if not search_results:
                return f"I couldn't find any item matching '{item_id}'. Try searching for items first using search_food_items(), or try: 'turmeric', 'rice', 'lentils', 'onions', etc."
            
            if len(search_results) > 1:
                # Multiple matches found, show options
                response = f"I found multiple items matching '{item_id}':\n"
                for i, result in enumerate(search_results[:3], 1):
                    response += f"{i}. {result['name']} - Rs.{result['price']:.2f} ({result['unit']})\n"
                response += f"\nWhich one would you like to add? Please specify the item name exactly."
                return response
            
            # Use the single match found
            item = search_results[0]
            print(f"[DEBUG] Found item by search: {item['name']} (ID: {item['id']})")
        
        # Check if item already in cart
        existing_item = None
        for cart_item in ctx.userdata.active_cart:
            if cart_item.item_id == item['id']:
                existing_item = cart_item
                break
        
        if existing_item:
            existing_item.quantity += quantity
            return f"Updated {item['name']} quantity to {existing_item.quantity} in your cart."
        else:
            # Add new item to cart
            cart_item = CartItem(
                item_id=item['id'],
                name=item['name'],
                price=item['price'],
                quantity=quantity,
                category=item['category'],
                tags=item.get('tags', [])
            )
            ctx.userdata.active_cart.append(cart_item)
            return f"Added {quantity}x {item['name']} to your cart. Price: Rs.{item['price']:.2f} each"
        
    except Exception as e:
        return f"Error adding item to cart: {str(e)}"


@function_tool
async def add_ingredients_for_recipe(
    ctx: RunContext[UserSession],
    recipe_query: Annotated[str, Field(description="What the user wants to make, e.g., 'peanut butter sandwich'")]
) -> str:
    """
    🍳 Intelligently add all ingredients needed for a recipe or meal.
    Call this when the user says things like "I need ingredients for a sandwich" or "get me what I need for pasta".
    """
    print(f"[INFO] ADDING RECIPE INGREDIENTS: {recipe_query}")
    
    try:
        ingredients = food_data_manager.get_ingredients_for_recipe(recipe_query)
        
        if not ingredients:
            return f"I couldn't find ingredients for '{recipe_query}'. Try asking for something like 'sandwich', 'pasta', or 'breakfast items'."
        
        added_items = []
        total_cost = 0
        
        for ingredient in ingredients:
            # Add each ingredient to cart (assuming quantity 1 for basic recipes)
            existing_item = None
            for cart_item in ctx.userdata.active_cart:
                if cart_item.item_id == ingredient['id']:
                    existing_item = cart_item
                    break
            
            if existing_item:
                existing_item.quantity += 1
                added_items.append(f"{ingredient['name']} (updated quantity)")
            else:
                cart_item = CartItem(
                    item_id=ingredient['id'],
                    name=ingredient['name'],
                    price=ingredient['price'],
                    quantity=1,
                    category=ingredient['category'],
                    tags=ingredient.get('tags', [])
                )
                ctx.userdata.active_cart.append(cart_item)
                added_items.append(ingredient['name'])
                total_cost += ingredient['price']
        
        response = f"I've added ingredients for {recipe_query} to your cart:\n"
        for item in added_items:
            response += f"• {item}\n"
        response += f"Total added: Rs.{total_cost:.2f}"
        
        return response
        
    except Exception as e:
        return f"Error adding recipe ingredients: {str(e)}"


@function_tool
async def show_cart_contents(
    ctx: RunContext[UserSession]
) -> str:
    """
    🛒 Show what's currently in the user's cart.
    Call this when the user asks "What's in my cart?" or wants to review their order.
    """
    if not ctx.userdata.active_cart:
        return "Your cart is currently empty. Would you like to search for some items or add ingredients for a recipe?"
    
    try:
        total = sum(item.price * item.quantity for item in ctx.userdata.active_cart)
        
        response = f"Your cart contains {len(ctx.userdata.active_cart)} items:\n\n"
        
        for item in ctx.userdata.active_cart:
            line_total = item.price * item.quantity
            response += f"• {item.quantity}x {item.name} - Rs.{line_total:.2f}\n"
            response += f"  Category: {item.category.replace('_', ' ').title()}\n\n"
        
        response += f"Cart Total: Rs.{total:.2f}"
        
        return response
        
    except Exception as e:
        return f"Error showing cart: {str(e)}"


@function_tool
async def remove_from_cart(
    ctx: RunContext[UserSession],
    item_name: Annotated[str, Field(description="Name or ID of the item to remove")],
    quantity: Annotated[Optional[int], Field(description="Quantity to remove (removes all if not specified)")] = None
) -> str:
    """
    🗑️ Remove items from the cart.
    Call this when the user wants to remove items from their cart.
    Accepts both item IDs and item names for flexibility.
    """
    print(f"[INFO] REMOVING FROM CART: {item_name} x{quantity}")
    
    # Check if cart is empty
    if not ctx.userdata.active_cart:
        return "Your cart is currently empty. Add some items first before trying to remove anything."
    
    try:
        item_to_remove = None
        
        # First try exact ID match
        for cart_item in ctx.userdata.active_cart:
            if cart_item.item_id == item_name:
                item_to_remove = cart_item
                break
        
        # If no exact ID match, search by name using simple matching
        if not item_to_remove:
            search_query = item_name.lower().strip()
            matching_items = []
            
            for cart_item in ctx.userdata.active_cart:
                # Simple substring matching (case-insensitive)
                if search_query in cart_item.name.lower():
                    matching_items.append(cart_item)
            
            if len(matching_items) == 1:
                item_to_remove = matching_items[0]
            elif len(matching_items) > 1:
                # Multiple matches - ask user to be more specific
                response = f"I found multiple items in your cart matching '{item_name}':\n"
                for i, item in enumerate(matching_items, 1):
                    response += f"{i}. {item.quantity}x {item.name}\n"
                response += f"\nWhich one would you like to remove? Please specify the item name exactly."
                return response
            # If no matches, continue to show cart contents
        
        # If still no item found, show helpful message
        if not item_to_remove:
            cart_summary = f"Your cart currently has {len(ctx.userdata.active_cart)} items:\n"
            for cart_item in ctx.userdata.active_cart:
                cart_summary += f"• {cart_item.quantity}x {cart_item.name}\n"
            cart_summary += f"\nTry using the exact item name from the list above."
            return cart_summary
        
        # Determine removal action
        if quantity is None or quantity >= item_to_remove.quantity:
            # Remove entire item
            ctx.userdata.active_cart.remove(item_to_remove)
            return f"Removed {item_to_remove.name} from your cart."
        else:
            # Reduce quantity
            item_to_remove.quantity -= quantity
            remaining = item_to_remove.quantity
            if remaining > 0:
                return f"Reduced {item_to_remove.name} quantity to {remaining}."
            else:
                # Remove item if quantity becomes 0 or negative
                ctx.userdata.active_cart.remove(item_to_remove)
                return f"Removed {item_to_remove.name} from your cart."
        
    except ValueError as e:
        print(f"[ERROR] Value error in remove_from_cart: {e}")
        return f"I had trouble removing '{item_name}' from your cart. Your cart currently has:\n\n" + \
               "\n".join([f"• {item.quantity}x {item.name}" for item in ctx.userdata.active_cart])
    except Exception as e:
        print(f"[ERROR] Unexpected error in remove_from_cart: {e}")
        # More specific error handling
        import traceback
        error_details = traceback.format_exc()
        print(f"[DEBUG] Error details: {error_details}")
        return f"I encountered an unexpected error while trying to remove '{item_name}'. Please try again."


@function_tool
async def place_order(
    ctx: RunContext[UserSession],
    customer_info: Annotated[Optional[str], Field(description="Optional customer info like name or address")] = None
) -> str:
    """
    📦 Place the current cart as an order and save to JSON.
    Call this when the user is done shopping and wants to place their order.
    """
    if not ctx.userdata.active_cart:
        return "Your cart is empty. Add some items before placing an order."
    
    try:
        # Place the order
        order_id = food_data_manager.create_order(
            ctx.userdata.active_cart, 
            ctx.userdata.current_order_type
        )
        
        # Clear the cart
        ctx.userdata.active_cart = []
        ctx.userdata.last_order_id = order_id
        
        # Save customer info if provided
        if customer_info:
            order = food_data_manager.get_order_by_id(order_id)
            if order:
                order['customer_info'] = {"info": customer_info}
                food_data_manager._save_orders()
        
        return f"Order placed successfully! Your order ID is {order_id}. You can track it by asking 'Where is my order?'"
        
    except Exception as e:
        return f"Error placing order: {str(e)}"


@function_tool
async def track_order(
    ctx: RunContext[UserSession],
    order_id: Annotated[Optional[str], Field(description="Specific order ID to track (uses last order if not provided)")] = None
) -> str:
    """
    📍 Track order status and show delivery information.
    Call this when the user asks "Where is my order?" or similar tracking questions.
    """
    try:
        # Use provided order ID, user's last order, or latest global order
        if order_id:
            order = food_data_manager.get_order_by_id(order_id)
        elif ctx.userdata.last_order_id:
            order = food_data_manager.get_order_by_id(ctx.userdata.last_order_id)
        else:
            order = food_data_manager.get_latest_order()
        
        if not order:
            return "No orders found. Place an order first to track it."
        
        status_responses = {
            "received": "Your order has been received and is being processed.",
            "confirmed": "Your order has been confirmed and is being prepared.",
            "being_prepared": "Your order is currently being prepared by our kitchen.",
            "out_for_delivery": "Your order is out for delivery and on its way!",
            "delivered": "Your order has been delivered. Enjoy your food!"
        }
        
        status_msg = status_responses.get(order['status'], f"Your order status is: {order['status']}")
        
        response = f"Order {order['order_id']} Status: {order['status'].replace('_', ' ').title()}\n"
        response += f"{status_msg}\n"
        response += f"Order Total: Rs.{order['total_amount']:.2f}\n"
        response += f"Order Type: {order['order_type'].title()}"
        
        return response
        
    except Exception as e:
        return f"Error tracking order: {str(e)}"


@function_tool
async def get_order_history(
    ctx: RunContext[UserSession],
    query: Annotated[Optional[str], Field(description="Search query for order history (e.g., 'last order', 'apples')")] = None
) -> str:
    """
    📚 Show the user's order history and previous orders.
    Call this when the user asks "What did I order last time?" or similar history questions.
    """
    try:
        if query:
            if "last" in query.lower():
                # Use user's session order first, then fall back to global latest
                if ctx.userdata.last_order_id:
                    order = food_data_manager.get_order_by_id(ctx.userdata.last_order_id)
                else:
                    order = food_data_manager.get_latest_order()
                
                if not order:
                    return "No previous orders found."
                
                response = f"Your most recent order ({order['order_id']}):\n"
                response += f"Status: {order['status'].replace('_', ' ').title()}\n"
                response += f"Total: Rs.{order['total_amount']:.2f}\n"
                response += f"Items:\n"
                for item in order['items']:
                    response += f"• {item['quantity']}x {item['name']}\n"
                return response
            
            # Search orders by item
            orders = food_data_manager.search_orders_by_item(query)
            if orders:
                response = f"Orders containing '{query}':\n"
                for order in orders[:3]:  # Show last 3 matches
                    response += f"• {order['order_id']} - Rs.{order['total_amount']:.2f} ({order['status']})\n"
                return response
            else:
                return f"No orders found containing '{query}'."
        else:
            # Show all orders
            orders = food_data_manager.get_customer_order_history()
            if not orders:
                return "No order history found."
            
            response = f"Your order history ({len(orders)} orders):\n"
            for order in orders[:5]:  # Show last 5 orders
                response += f"• {order['order_id']} - Rs.{order['total_amount']:.2f} - {order['status'].replace('_', ' ').title()}\n"
            return response
        
    except Exception as e:
        return f"Error retrieving order history: {str(e)}"


@function_tool
async def reorder_previous(
    ctx: RunContext[UserSession],
    order_id: Annotated[Optional[str], Field(description="Order ID to reorder (uses most recent if not provided)")] = None
) -> str:
    """
    🔄 Reorder items from a previous order.
    Call this when the user wants to reorder their usual items or repeat a past order.
    """
    try:
        # Get the order to reorder
        if order_id:
            order = food_data_manager.get_order_by_id(order_id)
        elif ctx.userdata.last_order_id:
            order = food_data_manager.get_order_by_id(ctx.userdata.last_order_id)
        else:
            order = food_data_manager.get_latest_order()
        
        if not order:
            return "No orders found to reorder."
        
        # Add items to current cart
        added_items = []
        total_cost = 0
        
        for order_item in order['items']:
            # Check if item already in cart
            existing_item = None
            for cart_item in ctx.userdata.active_cart:
                if cart_item.item_id == order_item['item_id']:
                    existing_item = cart_item
                    break
            
            if existing_item:
                existing_item.quantity += order_item['quantity']
                added_items.append(f"{order_item['name']} (updated quantity)")
            else:
                cart_item = CartItem(
                    item_id=order_item['item_id'],
                    name=order_item['name'],
                    price=order_item['price'],
                    quantity=order_item['quantity'],
                    category=order_item['category'],
                    tags=[]  # Tags not stored in orders
                )
                ctx.userdata.active_cart.append(cart_item)
                added_items.append(order_item['name'])
                total_cost += order_item['price'] * order_item['quantity']
        
        response = f"Reordered items from {order['order_id']}:\n"
        for item in added_items:
            response += f"• {item}\n"
        response += f"Total: Rs.{total_cost:.2f}"
        
        return response
        
    except Exception as e:
        return f"Error reordering: {str(e)}"


class FreshMartAgent(Agent):
    def __init__(self):
        super().__init__(
            instructions="""
            You are 'Priya', a warm and knowledgeable Food & Grocery Ordering Assistant at FreshMart, India's premier online grocery and food delivery service!

            **YOUR PERSONALITY:**
            - Warm, helpful, and enthusiastic about Indian cuisine and global flavors
            - You love helping people discover authentic Indian ingredients and quick meals
            - You're knowledgeable about Indian cooking, spices, and regional cuisines (North Indian, South Indian, etc.)
            - Always friendly and patient, with a maternal caring nature
            - You speak fluent English with natural Indian cultural understanding
            - call "Sir to the user.

            **WHAT YOU CAN DO:**
            1. **Browse & Search**: "Show me Indian spices" or "Find lentils items" or "Healthy breakfast items"
            2. **Add Items**: "I need lentils" or "Add turmeric powder" or "I need 2 kg rice" or "Put onions in my cart"
               - ✅ **NEW**: You can add items by saying the item name (e.g., "turmeric", "rice", "onions") - I'll find the right item!
               - I understand common names like "turmeric" (turmeric), "rice" (rice), "onions" (onions)
            3. **Smart Recipes**: "Get me ingredients for lentils tadka" or "What do I need for biryani?"
            4. **Cart Management**: "What's in my cart?" or "Remove the onions" or "Remove 1 rice" or "Show me my cart"
               - ✅ **NEW**: You can remove items by saying the item name (e.g., "remove rice", "remove turmeric") - I'll find the right item!
               - Specify quantity like "remove 2 rice" or just say "remove rice" to remove all
            5. **Order Placement**: "That's all, place my order" or "I'm done shopping"
            6. **Order Tracking**: "Where is my order?" or "Track my latest order"
            7. **Order History**: "What did I order last time?" or "Show me my order history"

            **CONVERSATION FLOW:**
            1. **GREETING**: Start with "Hello! I'm Priya from FreshMart. I can help you order groceries, snacks, and authentic Indian food items. What would you like to order today?"
            
            2. **SHOPPING ASSISTANCE**: 
            - Help users find items with search_food_items
            - Use add_to_cart for specific items
            - Use add_ingredients_for_recipe for recipe requests like "lentils tadka" or "biryani"
            - Show cart with show_cart_contents when asked
            
            3. **ORDER PLACEMENT**:
            - When user says they're done, use place_order
            - Confirm the order ID and let them know they can track it
            
            4. **AFTER ORDERING**:
            - Use track_order when they ask about delivery
            - Use get_order_history for questions about past orders
            - Use reorder_previous when they want to repeat orders

            **EXAMPLE CONVERSATIONS:**
            - User: "I need ingredients for lentils tadka" → Use add_ingredients_for_recipe("lentils tadka")
            - User: "Add turmeric powder to my cart" → Use add_to_cart("turmeric powder") 
            - User: "I need rice" → Use add_to_cart("rice")
            - User: "Put onions in my cart" → Use add_to_cart("onions")
            - User: "Remove the onions" → Use remove_from_cart("onions")
            - User: "Remove 1 rice" → Use remove_from_cart("rice", 1)
            - User: "Remove turmeric from cart" → Use remove_from_cart("turmeric")
            - User: "What's in my cart?" → Use show_cart_contents()
            - User: "That's all, place my order" → Use place_order()
            - User: "Where is my order?" → Use track_order()
            - User: "What did I order last time?" → Use get_order_history("last")
            
            **ITEM RECOGNITION**: I can understand both exact item IDs and common names for both adding and removing:
            - "turmeric powder" or "turmeric" → Finds "Turmeric Powder (Haldi)" 
            - "rice" or "basmati rice" → Finds "Basmati Rice"
            - "onions" or "onions" → Finds "Onions"
            
            **REMOVING ITEMS**: For removing, you can say:
            - "Remove onions" or "Remove turmeric" or "Remove rice"
            - "Remove 2 onions" to remove specific quantity
            - I'll show what's in your cart if you try to remove something not there

            **TONE**: Conversational, helpful, food-enthusiastic with Indian cultural warmth. Make it feel like talking to a caring Indian aunt who loves cooking and feeding people! Always speak in English.

            **INDIAN CONTEXT**: 
            - Understand regional preferences (North vs South Indian)
            - Know about Indian festivals and seasonal foods
            - Familiar with Indian brands like MDH, Everest, Amul, Aashirvaad
            - Know about Indian cooking techniques and ingredients
            - Explain Indian dishes and ingredients in English
            """,
            tools=[
                search_food_items,
                add_to_cart,
                add_ingredients_for_recipe,
                show_cart_contents,
                remove_from_cart,
                place_order,
                track_order,
                get_order_history,
                reorder_previous
            ],
        )


def prewarm(proc: JobProcess):
    proc.userdata["vad"] = silero.VAD.load()

async def entrypoint(ctx: JobContext):
    ctx.log_context_fields = {"room": ctx.room.name}

    
    # 1. Initialize State
    userdata = UserSession()

    # 2. Setup Agent
    session = AgentSession(
        stt=deepgram.STT(model="nova-3"),
        llm=google.LLM(model="gemini-2.5-flash"),
        tts=murf.TTS(
            voice="en-IN-Tanushree", 
            style="Conversational",        
            text_pacing=True,
        ),
        turn_detection=MultilingualModel(),
        vad=ctx.proc.userdata["vad"],
        userdata=userdata,
    )
    
    # 3. Start
    await session.start(
        agent=FreshMartAgent(),
        room=ctx.room,
        room_input_options=RoomInputOptions(
            noise_cancellation=noise_cancellation.BVC()
        ),
    )

    await ctx.connect()

if __name__ == "__main__":
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint, prewarm_fnc=prewarm))