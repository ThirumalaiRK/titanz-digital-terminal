# Store Status Management System

## Overview
The Store Status feature allows admins to control whether the store is accepting orders. When the store is set to "OFFLINE", customers see a friendly message instead of the menu, preventing them from placing orders.

## Features

### 🎛️ **Admin Control**
- **Real-time Toggle**: Admins can instantly switch the store between ONLINE and OFFLINE
- **Visual Indicator**: Color-coded status (Green = Online, Red = Offline)
- **Prominent Placement**: Status toggle is visible in the admin header on all pages
- **Toast Notifications**: Confirmation messages when status changes

### 👥 **Customer Experience**
- **Friendly Messaging**: Polite, engaging message when store is closed
- **Visual Appeal**: Beautiful animated banner with coffee cup icon
- **Helpful Information**: Cards with "Check Back Soon" and "Need Help?" messages
- **No Confusion**: Customers can't access menu or place orders when closed

### ⚡ **Real-time Sync**
- **Instant Updates**: Changes sync immediately across all devices
- **Supabase Realtime**: Uses Supabase subscriptions for live updates
- **No Refresh Needed**: Status updates automatically without page reload

## How It Works

### Database Schema
```sql
CREATE TABLE store_settings (
    id INTEGER PRIMARY KEY,
    is_store_online BOOLEAN DEFAULT true,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
    CONSTRAINT single_row CHECK (id = 1)
);
```

### Admin Flow
1. Admin toggles the store status switch in the header
2. Status is saved to `store_settings` table in Supabase
3. All connected clients receive real-time update
4. Toast notification confirms the change

### Customer Flow
1. Customer visits the menu page
2. App checks `store_settings.is_store_online`
3. If `false`, display `StoreClosedBanner`
4. If `true`, show normal menu

## Components

### 1. `useStoreStatus` Hook
**Location**: `src/hooks/useStoreStatus.ts`

**Purpose**: Manages store status state and provides methods to toggle it

**API**:
```typescript
const { isOnline, loading, toggleStatus, refetch } = useStoreStatus();

// isOnline: boolean - Current store status
// loading: boolean - Loading state
// toggleStatus: (newStatus: boolean) => Promise<boolean> - Toggle status
// refetch: () => void - Manually refresh status
```

**Features**:
- Real-time subscriptions via Supabase
- Automatic state updates
- Error handling

### 2. `StoreStatusToggle` Component
**Location**: `src/components/admin/StoreStatusToggle.tsx`

**Purpose**: Admin UI control for toggling store status

**Features**:
- Color-coded indicator (green/red)
- Animated pulsing dot
- Power icon
- Loading states
- Toast notifications

**Usage**:
```tsx
import StoreStatusToggle from '@/components/admin/StoreStatusToggle';

<StoreStatusToggle />
```

### 3. `StoreClosedBanner` Component
**Location**: `src/components/customer/StoreClosedBanner.tsx`

**Purpose**: Customer-facing message when store is closed

**Features**:
- Animated coffee cup icon with glow effect
- Friendly, engaging copy
- Information cards
- Optional contact button
- Decorative background elements

**Usage**:
```tsx
import StoreClosedBanner from '@/components/customer/StoreClosedBanner';

{!isOnline && <StoreClosedBanner />}
```

## Implementation Guide

### Step 1: Database Setup
The `store_settings` table is already created in `schema.sql`. If you need to create it manually:

```sql
INSERT INTO store_settings (id, is_store_online) 
VALUES (1, true)
ON CONFLICT (id) DO NOTHING;
```

### Step 2: Admin Integration
The `AdminLayout` component already includes the `StoreStatusToggle`. It appears in the header on all admin pages.

### Step 3: Customer Pages
Add the store status check to any customer-facing page where you want to prevent access when closed:

```tsx
import { useStoreStatus } from '@/hooks/useStoreStatus';
import StoreClosedBanner from '@/components/customer/StoreClosedBanner';

const YourPage = () => {
  const { isOnline, loading } = useStoreStatus();

  if (!loading && !isOnline) {
    return <StoreClosedBanner />;
  }

  return (
    // Your normal page content
  );
};
```

## Messaging Guidelines

The store closed message uses friendly, engaging language:

✅ **Good Examples**:
- "We're Taking a Break! ☕"
- "Our kitchen is currently closed"
- "We'll be back soon with delicious food ready for you"

❌ **Avoid**:
- "CLOSED"
- "Service unavailable"
- "Come back later"

## Best Practices

### 1. **Communication**
- Always inform customers in advance if you plan to close
- Use social media to announce closures
- Consider adding operating hours to the banner

### 2. **Timing**
- Don't close the store during peak hours unexpectedly
- Use the toggle for planned breaks, maintenance, or end of day

### 3. **Testing**
- Test the toggle before using it in production
- Verify that customers see the banner immediately
- Check that orders can't be placed when offline

### 4. **Monitoring**
- Keep track of when the store is offline
- Monitor customer feedback about closures
- Consider adding analytics to track closure impact

## Troubleshooting

### Status not updating?
1. Check Supabase connection
2. Verify `store_settings` table exists
3. Check browser console for errors
4. Try refreshing the page

### Banner not showing?
1. Verify `isOnline` is `false` in database
2. Check that `StoreClosedBanner` is imported correctly
3. Ensure the status check is before the main return

### Toggle not working?
1. Check admin authentication
2. Verify database permissions
3. Check for JavaScript errors in console

## Future Enhancements

Potential improvements:
- **Scheduled Closures**: Set automatic open/close times
- **Custom Messages**: Admin-configurable closure messages
- **Operating Hours**: Display regular business hours
- **Partial Closures**: Close specific categories while keeping others open
- **Notification System**: Alert customers when store reopens

## Security Notes

- Store status is publicly readable (customers need to check it)
- Only authenticated admins can modify the status
- Real-time subscriptions are read-only for customers
- Database RLS policies enforce these permissions

## Summary

The Store Status Management System provides a simple, elegant way to control order acceptance:

✅ **Admin**: One-click toggle with instant feedback  
✅ **Customer**: Beautiful, friendly closed message  
✅ **Real-time**: Instant sync across all devices  
✅ **Reliable**: Database-backed with error handling  

This feature improves operational control and customer communication! 🎉
