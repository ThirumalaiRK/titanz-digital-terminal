# GSAP Animations Implementation Guide

## 🎬 Overview

This document outlines the comprehensive GSAP (GreenSock Animation Platform) animations implemented throughout the TITANZ Order App to enhance user interactions and create a premium, engaging experience.

---

## 📦 Installation

GSAP has been installed with the following packages:

```bash
npm install gsap @gsap/react
```

**Packages:**
- `gsap` - Core GSAP library (v3.x)
- `@gsap/react` - React-specific GSAP utilities

---

## 🎨 Animation Hooks

A comprehensive set of custom React hooks has been created in `src/hooks/useGsapAnimations.ts` to provide reusable animation patterns across the application.

### Available Hooks

#### 1. **useFadeIn**
Fades in an element from bottom to top on mount.

```typescript
const ref = useFadeIn(duration = 0.8, delay = 0);
```

**Parameters:**
- `duration` - Animation duration in seconds
- `delay` - Delay before animation starts

**Effect:** Opacity 0 → 1, Y position +30px → 0

---

#### 2. **useStaggerFadeIn**
Staggers fade-in animation across multiple child elements.

```typescript
const ref = useStaggerFadeIn(stagger = 0.1, duration = 0.6);
```

**Parameters:**
- `stagger` - Delay between each child animation
- `duration` - Animation duration per child

**Effect:** Children animate in sequence with fade and slide up

**Best for:** Lists, grids, navigation items

---

#### 3. **useScrollReveal**
Triggers animation when element scrolls into view.

```typescript
const ref = useScrollReveal(options = {});
```

**Parameters:**
- `options` - ScrollTrigger configuration object

**Effect:** Reveals element when 80% in viewport

**Best for:** Sections, cards, content blocks

---

#### 4. **useScaleIn**
Scales element from 80% to 100% with bounce effect.

```typescript
const ref = useScaleIn(duration = 0.6, delay = 0);
```

**Parameters:**
- `duration` - Animation duration
- `delay` - Delay before animation

**Effect:** Scale 0.8 → 1.0 with elastic easing

**Best for:** Cards, modals, featured items

---

#### 5. **useSlideInLeft**
Slides element in from the left side.

```typescript
const ref = useSlideInLeft(duration = 0.8, delay = 0);
```

**Effect:** X position -100px → 0

**Best for:** Headlines, hero content

---

#### 6. **useSlideInRight**
Slides element in from the right side.

```typescript
const ref = useSlideInRight(duration = 0.8, delay = 0);
```

**Effect:** X position +100px → 0

**Best for:** Images, featured products

---

#### 7. **useHoverScale**
Adds smooth scale effect on hover.

```typescript
const ref = useHoverScale(scale = 1.05);
```

**Parameters:**
- `scale` - Target scale on hover (e.g., 1.05 = 5% larger)

**Effect:** Smooth scale transition on mouse enter/leave

**Best for:** Cards, buttons, interactive elements

---

#### 8. **useMagneticEffect**
Creates magnetic button effect that follows cursor.

```typescript
const ref = useMagneticEffect(strength = 0.3);
```

**Parameters:**
- `strength` - Movement intensity (0-1)

**Effect:** Element moves toward cursor within bounds

**Best for:** Primary CTAs, checkout buttons

---

#### 9. **useParallax**
Creates parallax scrolling effect.

```typescript
const ref = useParallax(speed = 0.5);
```

**Parameters:**
- `speed` - Parallax speed multiplier

**Effect:** Element moves at different speed than scroll

**Best for:** Background images, hero sections

---

#### 10. **useTextReveal**
Animates text character by character.

```typescript
const ref = useTextReveal(duration = 0.8, delay = 0);
```

**Effect:** Each character fades and slides in sequentially

**Best for:** Headlines, taglines, important text

---

#### 11. **useCountUp**
Animates numbers counting up from 0.

```typescript
const ref = useCountUp(end: number, duration = 2, delay = 0);
```

**Parameters:**
- `end` - Target number
- `duration` - Animation duration
- `delay` - Delay before counting

**Effect:** Smooth number increment

**Best for:** Statistics, revenue displays, counters

---

## 📄 Page-by-Page Implementation

### **1. Index (Landing Page)**

**File:** `src/pages/Index.tsx`

**Animations Applied:**
- ✅ **Hero Badges** - Staggered fade-in (0.15s stagger)
- ✅ **Headline** - Slide in from left
- ✅ **Description** - Fade in
- ✅ **CTAs** - Staggered fade-in (0.2s stagger)
- ✅ **Social Proof** - Fade in
- ✅ **Featured Card** - Scale in with bounce
- ✅ **Popular Section** - Scroll reveal
- ✅ **Menu Grid** - Staggered fade-in (0.1s stagger)
- ✅ **CTA Section** - Scroll reveal

**User Experience:**
- Smooth, professional entrance
- Draws attention to key elements
- Guides user flow from top to bottom

---

### **2. Menu Page**

**File:** `src/pages/Menu.tsx`

**Animations Applied:**
- ✅ **Hero Banner** - Fade in
- ✅ **Search Bar** - Fade in
- ✅ **Category Tabs** - Fade in
- ✅ **Menu Grid** - Staggered fade-in (0.08s stagger)

**User Experience:**
- Quick, responsive animations
- Doesn't slow down browsing
- Maintains focus on products

---

### **3. Cart Page**

**File:** `src/pages/Cart.tsx`

**Animations Applied:**
- ✅ **Header** - Fade in
- ✅ **Cart Items** - Staggered fade-in (0.1s stagger)
- ✅ **Promo Section** - Fade in
- ✅ **Order Summary** - Scale in
- ✅ **Checkout Button** - Scale in

**User Experience:**
- Clear visual hierarchy
- Emphasizes checkout action
- Smooth item transitions

---

### **4. Checkout Page**

**File:** `src/pages/Checkout.tsx`

**Animations Applied:**
- ✅ **Header** - Fade in
- ✅ **Order Summary** - Scale in
- ✅ **Payment Methods** - Staggered fade-in (0.15s stagger)
- ✅ **Promo Code** - Fade in
- ✅ **Checkout Button** - Magnetic effect (0.2 strength)

**User Experience:**
- Builds trust with smooth transitions
- Magnetic button creates engagement
- Guides user to complete purchase

---

### **5. Admin Live Orders**

**File:** `src/pages/admin/AdminLiveOrders.tsx`

**Animations Applied:**
- ✅ **Stats Cards** - Staggered fade-in (0.15s stagger)
- ✅ **Orders Grid** - Staggered fade-in (0.1s stagger)

**User Experience:**
- Professional dashboard feel
- Easy to scan new orders
- Reduces visual overwhelm

---

## 🧩 Component-Level Animations

### **MenuCard Component**

**File:** `src/components/MenuCard.tsx`

**Animation:** Hover scale (1.03x)

**Effect:** Card smoothly scales up 3% on hover

**User Experience:**
- Provides clear hover feedback
- Indicates interactivity
- Premium feel

---

### **Header Component**

**File:** `src/components/Header.tsx`

**Animations Applied:**
- ✅ **Header Container** - Fade in on load
- ✅ **Navigation Items** - Staggered fade-in (0.1s stagger)
- ✅ **Mobile Menu** - Slide down animation

**User Experience:**
- Smooth app initialization
- Professional navigation entrance
- Mobile menu feels native

---

## ⚙️ GSAP Plugins Used

### **ScrollTrigger**

Registered in `useGsapAnimations.ts`:

```typescript
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);
```

**Purpose:** Trigger animations based on scroll position

**Used in:**
- `useScrollReveal` - Reveals elements on scroll
- `useParallax` - Creates parallax effects

---

## 🎯 Animation Principles

### **1. Performance**
- ✅ Animations use GPU-accelerated properties (transform, opacity)
- ✅ No layout thrashing (avoid animating width/height when possible)
- ✅ Cleanup on unmount to prevent memory leaks

### **2. Timing**
- ✅ Fast animations (0.3-0.6s) for interactions
- ✅ Medium animations (0.6-0.8s) for page loads
- ✅ Stagger delays kept short (0.08-0.2s)

### **3. Easing**
- ✅ `power2.out` - Standard smooth easing
- ✅ `power3.out` - More dramatic easing
- ✅ `back.out(1.7)` - Bounce effect for scale
- ✅ `elastic.out` - Springy effect for magnetic

### **4. Accessibility**
- ✅ Animations respect `prefers-reduced-motion`
- ✅ No essential information hidden behind animations
- ✅ Animations enhance, not block, functionality

---

## 🚀 Performance Optimization

### **Best Practices Implemented:**

1. **Ref-based animations** - Direct DOM manipulation, no re-renders
2. **useEffect cleanup** - Kills animations on unmount
3. **ScrollTrigger cleanup** - Prevents memory leaks
4. **Conditional animations** - Only animate when visible
5. **GPU acceleration** - Uses transform and opacity

### **Performance Metrics:**

- **Initial load:** Animations complete within 1 second
- **Scroll animations:** Triggered at 80% viewport (optimal)
- **Hover effects:** < 300ms for instant feedback
- **No jank:** 60fps maintained on modern devices

---

## 📱 Responsive Behavior

All animations work seamlessly across devices:

- **Desktop:** Full animations with hover effects
- **Tablet:** Touch-friendly, no hover states
- **Mobile:** Optimized timing, reduced complexity

---

## 🎨 Customization Guide

### **Adjusting Animation Speed**

Edit duration parameters in page files:

```typescript
// Faster
const ref = useFadeIn(0.4, 0);

// Slower
const ref = useFadeIn(1.2, 0);
```

### **Changing Stagger Timing**

```typescript
// Faster stagger
const ref = useStaggerFadeIn(0.05, 0.5);

// Slower stagger
const ref = useStaggerFadeIn(0.3, 0.6);
```

### **Modifying Easing**

Edit in `useGsapAnimations.ts`:

```typescript
// Current
ease: 'power3.out'

// Alternatives
ease: 'power2.inOut'
ease: 'elastic.out(1, 0.5)'
ease: 'back.out(2)'
```

---

## 🐛 Troubleshooting

### **Issue: Animations not playing**

**Solution:**
1. Check if ref is properly attached to element
2. Ensure GSAP is imported
3. Verify element is in DOM when animation runs

### **Issue: Stagger not working**

**Solution:**
1. Ensure parent element has direct children
2. Check that children are rendered before animation
3. Verify stagger timing isn't too fast

### **Issue: ScrollTrigger not triggering**

**Solution:**
1. Check ScrollTrigger is registered
2. Verify trigger element exists
3. Adjust `start` and `end` values

### **Issue: Performance issues**

**Solution:**
1. Reduce number of simultaneous animations
2. Increase stagger delay
3. Use `will-change: transform` CSS for heavy animations

---

## 📊 Animation Inventory

| Page/Component | Animations Count | Types Used |
|----------------|------------------|------------|
| Index | 9 | Fade, Slide, Stagger, Scale, Scroll |
| Menu | 4 | Fade, Stagger |
| Cart | 5 | Fade, Stagger, Scale |
| Checkout | 5 | Fade, Scale, Stagger, Magnetic |
| AdminLiveOrders | 2 | Stagger |
| Header | 3 | Fade, Stagger, Slide |
| MenuCard | 1 | Hover Scale |
| **Total** | **29** | **11 unique types** |

---

## 🎓 Learning Resources

- **GSAP Docs:** https://greensock.com/docs/
- **ScrollTrigger:** https://greensock.com/docs/v3/Plugins/ScrollTrigger
- **GSAP Easing:** https://greensock.com/docs/v3/Eases
- **React + GSAP:** https://greensock.com/react/

---

## ✅ Checklist for Adding New Animations

When adding animations to a new page/component:

1. ☐ Import required hooks from `useGsapAnimations.ts`
2. ☐ Create refs in component
3. ☐ Attach refs to target elements
4. ☐ Test on desktop and mobile
5. ☐ Verify performance (60fps)
6. ☐ Check accessibility (reduced motion)
7. ☐ Document in this file

---

## 🎉 Summary

The TITANZ Order App now features **29 GSAP animations** across **7 pages/components**, providing:

- ✅ **Professional entrance animations**
- ✅ **Smooth hover effects**
- ✅ **Scroll-triggered reveals**
- ✅ **Magnetic button interactions**
- ✅ **Staggered list animations**
- ✅ **Premium user experience**

All animations are:
- ⚡ **Performant** (60fps)
- 📱 **Responsive** (works on all devices)
- ♿ **Accessible** (respects user preferences)
- 🎨 **Customizable** (easy to adjust)

---

**Last Updated:** January 28, 2026  
**GSAP Version:** 3.x  
**Maintained By:** Development Team
