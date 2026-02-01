# Customization Options - Integration Guide

## Overview
The **Customization Options** feature allows admins to add customizable add-ons to menu items (like "Extra Cheese", "Extra Spicy", etc.) that customers can select when ordering.

## How It Works

### 1. Admin Side (Add Menu Item Modal)
When creating a new menu item, admins can add customization options:

**Example:**
- **Item**: Chicken Burger
- **Customizations**:
  - Extra Cheese → +₹20
  - Extra Spicy → +₹10
  - Extra Patty → +₹50

### 2. Database Storage
Customizations are stored in the `item_customizations` table:

```sql
CREATE TABLE item_customizations (
    id UUID PRIMARY KEY,
    menu_item_id TEXT REFERENCES menu_items(id),
    name TEXT NOT NULL,
    price DECIMAL(10, 2) DEFAULT 0.00
);
```

**Example Records:**
| id | menu_item_id | name | price |
|----|--------------|------|-------|
| uuid-1 | chicken_burger | Extra Cheese | 20.00 |
| uuid-2 | chicken_burger | Extra Spicy | 10.00 |
| uuid-3 | chicken_burger | Extra Patty | 50.00 |

### 3. Customer Side (Product Detail Modal)
When customers view the product, they see these customizations as checkboxes:

```
Chicken Burger - ₹99

Customize Your Order:
☐ Extra Cheese (+₹20)
☐ Extra Spicy (+₹10)
☐ Extra Patty (+₹50)

Total: ₹99
```

If they select "Extra Cheese" and "Extra Spicy":
```
Total: ₹129 (₹99 + ₹20 + ₹10)
```

### 4. Data Flow

```
Admin Creates Item
    ↓
Customizations Saved to Database
    ↓
useMenu Hook Fetches Item + Customizations
    ↓
Product Detail Modal Displays Options
    ↓
Customer Selects Options
    ↓
Cart Stores Selected Customizations
    ↓
Order Includes Customization Details
```

## Integration with useMenu Hook

The `useMenu` hook already fetches customizations:

```typescript
const { data: customizationsData } = await supabase
  .from('item_customizations')
  .select('*');

const formattedItems: MenuItem[] = (data || []).map(dbItem => {
  const itemCustomizations = customizationsData
    ?.filter(c => c.menu_item_id === dbItem.id)
    .map(c => ({ name: c.name, price: Number(c.price) })) || [];

  return {
    // ... other fields
    customizations: itemCustomizations
  };
});
```

## Product Detail Modal Integration

The `ProductDetailModal` component already supports customizations:

```typescript
// Available addons are displayed as checkboxes
const AVAILABLE_ADDONS = item.customizations || [
  { id: 'cheese', name: 'Extra Cheese', price: 20 },
  { id: 'spicy', name: 'Extra Spicy', price: 10 },
];

// When customer selects addons
const addonsPrice = selectedAddons.reduce(
  (sum, addonId) => {
    const addon = AVAILABLE_ADDONS.find(a => a.id === addonId);
    return sum + (addon?.price || 0);
  },
  0
);

// Total price calculation
const totalPrice = (basePrice + addonsPrice) * quantity;
```

## Example Usage

### Admin Creates Item:
1. Open "Add Menu Item" modal
2. Fill in basic details (name, price, category)
3. Add variants (optional): "Small", "Medium", "Large"
4. **Add customizations**:
   - Name: "Extra Cheese", Price: 20
   - Name: "Extra Spicy", Price: 10
   - Name: "Make it Vegan", Price: 30
5. Click "Add Menu Item"

### Customer Orders:
1. Browse menu, click on "Chicken Burger"
2. Product modal opens showing:
   - Base price: ₹99
   - Variants: Small/Medium/Large (if any)
   - **Customizations**:
     - ☐ Extra Cheese (+₹20)
     - ☐ Extra Spicy (+₹10)
     - ☐ Make it Vegan (+₹30)
3. Customer selects "Extra Cheese" and "Extra Spicy"
4. Total updates to: ₹129
5. Add to cart with selected customizations

### Order Record:
```json
{
  "item_name": "Chicken Burger (Medium)",
  "base_price": 99,
  "customizations": [
    { "name": "Extra Cheese", "price": 20 },
    { "name": "Extra Spicy", "price": 10 }
  ],
  "total": 129
}
```

## Benefits

✅ **Flexible Menu**: Add any customization without code changes
✅ **Dynamic Pricing**: Prices update automatically based on selections
✅ **Better UX**: Customers see exactly what they're paying for
✅ **Order Accuracy**: Customizations are stored with each order
✅ **Easy Management**: Add/remove customizations per item

## Notes

- Customizations are **optional** - items can have zero customizations
- Customizations are **item-specific** - each item has its own set
- Prices are **additive** - they add to the base/variant price
- Customizations sync **automatically** via the useMenu hook
- The Product Detail Modal will display them as soon as they're added
