# Changelog

All notable changes to the Titanz Order App will be documented in this file.

## [1.1.0] - 2026-01-29
### Added
- **Promo Banner Manager**: New Admin Dashboard page (`/admin/promos`) to manage carousel slides.
    - Create/Edit/Delete promo tiers.
    - Set active/inactive status and expiration dates.
    - Reorder slides visually.
- **Dynamic Menu Carousel**: Replaced static hero banner on Menu page with `PromoCarousel` component.
    - Auto-rotation active slides.
    - Displays headline, subtext, and promo badges.
- **Loyalty Redemption System**:
    - **Apple-Style Popup**: Premium modal for redemption confirmation (`AdminLoyaltyScanner`).
    - **Order Injection**: Automatically creates a "free" order in the kitchen queue upon redemption.
    - **Real-time Balance Update**: Instant point deduction and UI refresh.

### Changed
- **Admin Sidebar**: Added new "Promos" navigation link.
- **Store Status**: Integrated status toggles across admin components.

## [1.0.0] - 2026-01-01
### Initial Release
- Core ordering functionality (Menu, Cart, Checkout).
- Admin Dashboard (Orders, History, Menu Items).
- Supabase Integration for backend data.
- Basic Loyalty tracking.
