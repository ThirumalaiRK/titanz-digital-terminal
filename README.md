# 🍗 TITANZ Food Ordering & Management System

> A premium, high-performance food ordering application featuring a customer-facing PWA and a comprehensive Admin Dashboard. Built for speed, aesthetics, and scalability.

![Project Banner](https://images.unsplash.com/photo-1552566626-52f8b828add9?q=80&w=2070&auto=format&fit=crop)

### 🔴 **LIVE DEMO:** [https://titanzfc.in/](https://titanzfc.in/)

## 📋 Overlay

**Titanz Order App** is a dual-interface application designed to modernize restaurant operations:
1.  **Customer App**: A sleek, mobile-first Progressive Web App (PWA) for browsing menus, customizing orders, and unlocking loyalty rewards.
2.  **Admin Dashboard**: A powerful command center for managing menus, tracking live orders, analyzing sales data, and generating marketing assets like QR codes.

---

## ✨ Key Features

### 🛒 Customer Application
*   **Dynamic Menu System**: Real-time menu updates with category filtering and search.
*   **Deep Customization**: Support for variants (sizes) and add-ons (toppings) with price calculations.
*   **Smart Cart**: Persisted cart state, promo code application (`TITANZ50`), and "Free Item" unlock logic.
*   **Gamified Loyalty**: Points tracking, tier progression, and exclusive member perks.
*   **Guest & Member Checkout**: Frictionless checkout flows with support for delivery and pickup.

### 🎛️ Admin Dashboard (`/admin`)
*   **Live Operations**: Real-time order feed with "Kitchen Display" style status updates.
*   **Menu Management**: tailored CRUD interface for items, categories, and inventory.
*   **Analytics Suite**: Visual charts for revenue, popular items, and peak ordering hours.
*   **Marketing Tools**: 
    *   **QR Generator**: Create branded, high-res QR codes for tables/marketing.
    *   **Loyalty Scanner**: Built-in camera scanner for processing member reward cards.
*   **Device Management**: Control active tablets/kiosks in the store.

---

## 🛠️ Technology Stack

*   **Frontend**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
*   **Build Tool**: [Vite 5](https://vitejs.dev/) (MPA Configuration with Code Splitting)
*   **Styling**: 
    *   [Tailwind CSS](https://tailwindcss.com/) (Utility-first styling)
    *   [Shadcn UI](https://ui.shadcn.com/) (Accessible component primitives)
    *   [GSAP](https://gsap.com/) (High-performance animations)
*   **Backend / Database**: [Supabase](https://supabase.com/) (PostgreSQL, Auth, Realtime)
*   **State Management**: [TanStack Query](https://tanstack.com/query/latest) (Server state) + Context API (Client state)
*   **PWA**: Vite PWA Plugin (Offline capabilities, installability)

---

## 🚀 Getting Started

### Prerequisites
*   Node.js (v18 or higher)
*   npm or bun

### Installation

1.  **Clone the repository**
    ```bash
    git clone https://github.com/your-username/titanz-order-app.git
    cd titanz-order-app
    ```

2.  **Install dependencies**
    ```bash
    npm install
    # or
    bun install
    ```

3.  **Environment Setup**
    Create a `.env` file in the root directory:
    ```env
    VITE_SUPABASE_URL=your_supabase_project_url
    VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```

4.  **Run Development Server**
    ```bash
    npm run dev
    ```
    *   **Main App**: `http://localhost:8080`
    *   **Admin App**: `http://localhost:8080/admin/`

---

## 📂 Project Structure

```bash
src/
├── components/          # Reusable UI components
│   ├── admin/           # Admin-specific components (Charts, Modals)
│   ├── ui/              # Shadcn UI primitives (Buttons, Inputs)
│   └── ...
├── pages/
│   ├── admin/           # Admin route pages (Dashboard, Menu, QR)
│   └── ...              # Customer route pages (Home, Menu, Profile)
├── hooks/               # Custom React hooks (useCart, useAuth)
├── lib/                 # Utilities (cn, formatting)
├── integrations/        # Third-party integrations (Supabase)
└── main-admin.tsx       # Separate entry point for Admin App
```

---

## 🛡️ Admin Portal Guide

The Admin Portal is separated from the main bundle for performance and security.

1.  **Access:** Navigate to `/admin` (e.g., `https://titanz.app/admin`).
2.  **Authentication:** Requires a user with `role: 'admin'` in the `profiles` table.
3.  **Key Modules:**
    *   **Live Orders:** The "Heartbeat" of the kitchen. Auto-refreshes every 30s.
    *   **QR Generator:** Generate "Scan to Order" stickers for physical tables. Supports dynamic domains and table numbers.
    *   **Menu Manager:** Update prices, upload images, and toggle item availability instantly.

---

## 📦 Deployment

This project is configured for seamless deployment on Vercel.

1.  **Build Command:** `npm run build`
    *   *Note:* This runs a multi-page build, outputting both the main app and the admin app to `dist/`.
2.  **Output Directory:** `dist`
3.  **Routes:** The `vercel.json` removes `.html` extensions for clean URLs.

---

## 🤝 Contributing

1.  Fork the repository.
2.  Create a feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes.
4.  Push to the branch.
5.  Open a Pull Request.

---

**© 2026 Titanz Food. All rights reserved.**
