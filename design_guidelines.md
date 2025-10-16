# Provider Database - Design Guidelines

## Design Approach

**Selected Approach:** Design System - Utility-Focused  
**Rationale:** This is a data-heavy, productivity-focused tool for viewing and managing structured phone number data. The interface prioritizes clarity, quick scanning, and efficient information retrieval over visual flourish.

**Design Principles:**
- Information clarity over decoration
- Fast visual scanning and data discovery
- Clean, uncluttered layouts that emphasize content
- Responsive structure that works across devices

---

## Core Design Elements

### A. Color Palette

**Dark Mode (Primary):**
- Background: 220 15% 12%
- Surface: 220 15% 16%
- Border: 220 10% 25%
- Text Primary: 220 10% 95%
- Text Secondary: 220 8% 70%
- Accent/Interactive: 210 100% 60%
- Success/Active: 150 60% 50%

**Light Mode:**
- Background: 0 0% 100%
- Surface: 220 15% 98%
- Border: 220 10% 88%
- Text Primary: 220 15% 15%
- Text Secondary: 220 10% 45%
- Accent/Interactive: 210 100% 50%
- Success/Active: 150 55% 45%

### B. Typography

**Font Families:**
- Primary: 'Inter' or 'system-ui' for UI elements
- Monospace: 'JetBrains Mono' or 'Monaco' for phone numbers and data

**Hierarchy:**
- Page Titles: text-2xl md:text-3xl, font-semibold
- Section Headers: text-lg md:text-xl, font-medium
- Body Text: text-sm md:text-base
- Data/Numbers: text-sm, font-mono
- Labels: text-xs md:text-sm, uppercase tracking-wide

### C. Layout System

**Spacing Units:** Use Tailwind units of 2, 4, 6, 8, 12, 16, 20 for consistent rhythm
- Component padding: p-4 to p-6
- Section spacing: space-y-8 to space-y-12
- Container max-width: max-w-7xl
- Grid gaps: gap-4 to gap-6

**Layout Structure:**
- Two-column desktop layout (sidebar navigation + main content)
- Single column mobile layout with collapsible navigation
- Consistent padding: px-4 md:px-6 lg:px-8

### D. Component Library

**Navigation:**
- Fixed sidebar (desktop): Provider/Country tree view with expand/collapse
- Top mobile nav: Hamburger menu revealing full navigation
- Breadcrumbs: Show current path (Provider > Country > App)

**Data Display:**
- Cards: Rounded corners (rounded-lg), subtle shadow, hover lift effect
- Lists: Alternating row backgrounds for easy scanning
- Tables: Fixed header, striped rows, monospace font for numbers
- Copy buttons: Inline with each phone number for quick copying

**Status Indicators:**
- Connection status badge (top-right): "Connected" with green dot
- Data count badges: Show number of items per category

**Interactive Elements:**
- Primary buttons: Accent color background, white text
- Secondary buttons: Transparent with border, hover background
- Search bar: Prominent placement, instant filtering

**Empty States:**
- Centered illustrations with helpful text
- Clear CTAs to add data or refresh

### E. Interactions & Animations

**Minimal, Purposeful Motion:**
- Hover states: Subtle scale (scale-105) or opacity changes
- Expand/collapse: Smooth height transitions (transition-all duration-200)
- Copy feedback: Brief success toast notification
- Loading: Simple spinner or skeleton screens

**No unnecessary animations** - focus on instant feedback for user actions

---

## Page Structure

### Main Interface Layout

**Header (Fixed Top):**
- App title/logo (left)
- Search bar (center, prominent)
- Connection status + refresh button (right)

**Sidebar Navigation (Desktop, Left):**
- Hierarchical tree view of providers/countries/apps
- Expandable sections with caret icons
- Active state highlighting current selection
- Scroll independently from main content

**Main Content Area:**
- Breadcrumb navigation
- Section title with data count
- Phone numbers display (cards or table format)
- Each number with copy-to-clipboard button
- Empty state when no data selected

**Mobile Adaptation:**
- Hamburger menu replaces sidebar
- Full-screen overlay navigation
- Bottom sheet for number lists
- Sticky search bar

---

## Images

**No hero image required** - this is a utility application focused on data display. 

**Optional Icons:**
- Provider logos (if applicable) - small, circular avatars
- Flag icons for countries
- App icons (WhatsApp, TikTok, etc.) - 24px size

---

## Accessibility & Performance

- High contrast ratios (WCAG AA minimum)
- Keyboard navigation throughout
- Focus indicators on all interactive elements
- Screen reader labels for icon buttons
- Lazy load data as sections expand
- Virtual scrolling for long lists (100+ numbers)

---

## Key Experience Features

1. **Instant Copy:** One-click copy of any phone number
2. **Quick Search:** Filter across all providers/countries/apps in real-time
3. **Persistent State:** Remember last viewed provider/country
4. **Visual Hierarchy:** Clear separation between navigation and content
5. **Data Density:** Comfortable viewing of many numbers without overwhelming

This design prioritizes **speed, clarity, and efficiency** - allowing users to quickly find and copy phone numbers with minimal friction.