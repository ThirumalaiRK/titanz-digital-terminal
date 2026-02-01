# Performance Optimization Notes

## "Unused Index" Warnings
The Supabase Performance Advisor recently flagged several indices as "Unused".
**We explicitly recommend KEEPING these indices** for the following reasons:

### 1. Foreign Key Indices (Safety & Integrity)
The following indices cover Foreign Key columns:
- `idx_order_items_order_id`
- `idx_item_customizations_menu_item_id`
- `idx_menu_items_category_id`
- `idx_order_items_menu_item_id`
- `idx_redemptions_customer_id`
- `idx_redemptions_reward_id`

**Why we keep them:**
- **Cascading Deletes:** Without these indices, checking foreign key constraints during a `DELETE` or `UPDATE` on the parent table requires a *full table scan* of the child table. This can disastrously slow down the database as data grows.
- **Joins:** These columns are the most standard join targets. Even if they haven't been used *yet* in the current statistics window, they are architecturally necessary.

### 2. Feature-Specific Indices
- `idx_orders_phone_number`: This was added to support "Identity-Light" tracking for the loyalty system (looking up orders by phone). Removing it would degrade performance for phone-based lookups or analytics.

### Conclusion
The "Unused Index" warning in Postgres is based on usage statistics that reset or start from zero. For a new feature or a recently restarted database, "0 usage" is normal. **Do not remove these indices.**
