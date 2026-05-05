---
trigger: always_on
---

# TerraLens Design System

> All values defined as CSS custom properties in `app/globals.css`.
> Never use arbitrary values — always reference these tokens.

---

## 1. Core Principles

- **Clarity over decoration** — no unnecessary visuals; focus on workflow
- **Professional & restrained** — built for surveyors, engineers, B2B use
- **Action-driven** — every screen guides the next step
- **Accessibility first** — never sacrifice usability for aesthetics

---

## 2. Design Tokens

### Color Palette

```css
/* Primary */
--color-primary: #1A5C38;
--color-primary-hover: #12462C;
--color-primary-light: #E8F2EC;

/* Secondary */
--color-secondary: #2E7D52;
--color-secondary-hover: #256B44;

/* Accent (Amber) */
--color-accent: #F4A835;
--color-accent-hover: #E69720;

/* Neutrals */
--color-text: #1A1A1A;
--color-text-secondary: #525252;
--color-text-muted: #737373;
--color-border: #D4D4D4;
--color-border-light: #E5E5E5;
--color-background: #FAFAFA;
--color-surface: #FFFFFF;

/* Semantic */
--color-success: #16A34A;
--color-success-light: #DCFCE7;
--color-warning: #F59E0B;
--color-warning-light: #FEF3C7;
--color-error: #DC2626;
--color-error-light: #FEE2E2;
--color-info: #2563EB;
--color-info-light: #DBEAFE;

/* Tag Categories */
--color-tag-crop-health: #16A34A;
--color-tag-boundary: #2563EB;
--color-tag-erosion: #92400E;
--color-tag-damage: #7C3AED;
```

### Typography

```css
/* Font */
--font-family: 'Inter', system-ui, -apple-system, sans-serif;

/* Font Sizes */
--text-xs: 0.75rem;    /* 12px */
--text-sm: 0.875rem;   /* 14px */
--text-base: 1rem;      /* 16px */
--text-lg: 1.125rem;    /* 18px */
--text-xl: 1.25rem;    /* 20px */
--text-2xl: 1.5rem;    /* 24px */
--text-3xl: 1.875rem;  /* 30px */
--text-4xl: 2.25rem;    /* 36px */

/* Line Heights */
--leading-tight: 1.25;
--leading-normal: 1.5;
--leading-relaxed: 1.625;

/* Font Weights */
--font-normal: 400;
--font-medium: 500;
--font-semibold: 600;
--font-bold: 700;
```

### Spacing (8px Grid)

```css
--space-1: 0.25rem;   /* 4px */
--space-2: 0.5rem;    /* 8px */
--space-3: 0.75rem;    /* 12px */
--space-4: 1rem;       /* 16px */
--space-5: 1.25rem;   /* 20px */
--space-6: 1.5rem;    /* 24px */
--space-8: 2rem;      /* 32px */
--space-10: 2.5rem;   /* 40px */
--space-12: 3rem;      /* 48px */
--space-16: 4rem;     /* 64px */
```

### Layout

```css
--sidebar-width: 240px;
--topnav-height: 64px;
--content-max-width: 1100px;
--border-radius: 6px;
--border-radius-lg: 8px;
--border-radius-full: 9999px;
```

### Shadows

```css
--shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.05);
--shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
--shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
--shadow-none: none;
```

### Transitions

```css
--transition-fast: 150ms ease;
--transition-normal: 200ms ease;
--transition-slow: 300ms ease;
```

### Z-Index Scale

```css
--z-dropdown: 100;
--z-sticky: 200;
--z-tooltip: 300;
--z-modal-backdrop: 400;
--z-modal: 500;
--z-toast: 600;
```

---

## 3. Breakpoints

```css
/* Mobile (not supported in v1 — read-only) */
--breakpoint-sm: 640px;

/* Tablet */
--breakpoint-md: 768px;

/* Desktop */
--breakpoint-lg: 1280px;
```

> **Note:** Desktop-first approach in v1. Mobile is read-only view only.

---

## 4. Components

### Buttons

| Type | Style | Usage |
|------|-------|-------|
| Primary | Green background (#1A5C38), white text | Main action — ONE per screen |
| Secondary | White background, green border, green text | Secondary actions |
| Ghost | Transparent, green text | Tertiary actions, links |
| Danger | Red background (#DC2626), white text | Destructive actions |

```css
/* Button Base */
--button-height: 40px;
--button-padding-x: 16px;
--button-font-size: 14px;
--button-font-weight: 500;
--button-border-radius: 6px;
```

**States:**
- Hover: darken background 10%
- Active: darken background 15%
- Disabled: 50% opacity, cursor not-allowed
- Focus: 2px outline offset, --color-primary

### Inputs

```css
--input-height: 40px;
--input-padding-x: 12px;
--input-font-size: 14px;
--input-border: 1px solid --color-border;
--input-border-radius: 6px;
```

**States:**
- Default: --color-border
- Focus: --color-primary border, light green shadow
- Error: --color-error border
- Disabled: --color-background, 50% opacity

### Form Validation

```css
--input-error-font-size: 12px;
--input-error-color: --color-error;
--input-helper-font-size: 12px;
--input-helper-color: --color-text-muted;
```

- Error messages: --color-error, 12px, appear below input
- Helper text: --color-text-muted, 12px, appear below input
- Both use --space-2 gap from input

### Links

```css
--link-color: --color-primary;
--link-hover: --color-primary-hover;
--link-decoration: underline;
```

### Loading States

```css
/* Spinner */
--spinner-size: 20px;
--spinner-stroke: 2px;

/* Button loading */
--button-loading-opacity: 0.7;
```

- Inline spinner, rotate animation
- Button: show spinner, disable interaction
- Input: show spinner inside, right-aligned

### Skeleton

```css
--skeleton-bg: --color-border-light;
--skeleton-shine: linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent);
--skeleton-animation: 1.5s infinite;
```

- Match exact layout of loaded content
- Pulse/shimmer animation
- No interaction

### Tooltips

```css
--tooltip-bg: --color-text;
--tooltip-color: --color-surface;
--tooltip-padding: 8px 12px;
--tooltip-font-size: 12px;
--tooltip-radius: 4px;
--tooltip-max-width: 200px;
```

- Dark background, light text
- Arrow pointing to trigger
- 200ms delay show, instant hide
- z-index: --z-tooltip

### Badges

```css
--badge-height: 20px;
--badge-padding-x: 6px;
--badge-font-size: 11px;
--badge-font-weight: 600;
--badge-radius: --border-radius-full;
```

- Status badges: success/error/warning/info
- Notification counts: red background, positioned top-right

### Focus Ring

```css
--focus-ring-width: 2px;
--focus-ring-color: --color-primary;
--focus-ring-offset: 2px;
```

- Visible on all interactive elements
- Keyboard navigation required
- No color-only indicators

### Photo Cards

```css
--photo-card-size: 200px;
--photo-card-radius: 8px;
```

**Status Indicators:**
- Uploaded: subtle green border-left
- Tagged: category tag chip visible
- Flagged: amber border
- Generated: checkmark overlay

### Tag Chips

```css
--tag-height: 24px;
--tag-padding-x: 8px;
--tag-font-size: 12px;
--tag-border-radius: 4px;
```

| Category | Background | Text |
|----------|------------|------|
| Crop Health | #DCFCE7 | #16A34A |
| Boundary | #DBEAFE | #2563EB |
| Erosion | #FEF3C7 | #92400E |
| Damage | #EDE9FE | #7C3AED |

### Modals

```css
--modal-max-width: 480px;
--modal-padding: 24px;
--modal-radius: 8px;
```

- Centered with backdrop blur
- Destructive actions require typed confirmation
- Close on backdrop click or Esc

### Toasts

```css
--toast-width: 360px;
--toast-padding: 16px;
--toast-radius: 8px;
--toast-position: top-right, 16px from edges
```

- Max 3 visible at once
- Auto-dismiss after 5 seconds (unless error)
- Types: success, warning, error, info

### Tables

- Header: --color-primary background, white text
- Rows: alternating --color-surface / --color-background
- No horizontal scroll
- Sticky header on scroll

### Progress Bars

- Height: 4px (inline), 8px (prominent)
- Rounded ends
- Animate left-to-right fill
- Never block UI

---

## 5. Layout Structure

```
+------------------+------------------------+
| TopNav (64px)    |                        |
+------------------+                        |
| Sidebar (240px)  |      Content         |
|                  |   (max 1100px)     |
| nav items        |                        |
|                |                        |
+------------------+------------------------+
```

### Report Preview (Two-Column)

```
+----------------+------------------------+
|   Sidebar      |      Main Content      │
|   (300px)     |                      │
| - Table of    | Photo + Findings     │
|   sections    | split layout         │
| - Quick      |                    │
|   actions    | Inline editable     │
|              | auto-save          |
+----------------+------------------------+
```

### Photo Grid

- Desktop (≥1280px): 4 columns
- Tablet (768px-1279px): 3 columns
- Gap: 16px

---

## 6. Accessibility (Mandatory)

- All interactive elements: minimum 44×44px touch target
- Focus visible: 2px --color-primary outline
- Color contrast: minimum 4.5:1 for text, 3:1 for UI
- ARIA labels on all inputs and buttons
- Keyboard navigation: logical tab order
- Alt text for all images
- Form errors announced to screen readers

---

## 7. Empty States

Every empty state must include:

1. **Visual** — illustration or icon
2. **Heading** — what's empty (e.g., "No reports yet")
3. **Description** — why it's empty / context
4. **Action** — button to create first item

---

## 8. PDF Output

- A4 portrait, portrait orientation
- Matches preview UI exactly
- Category color coding
- Header: logo, report title, date
- Footer: page numbers, "Generated by TerraLens", disclaimer: "This report was generated using AI and should be verified by a qualified professional."

- Page margins: 20mm
- Header height: 40mm
- Footer height: 15mm

---

## 9. What the Agent Must Never Do

- Never use colors outside the palette
- Never use fonts other than Inter
- Never use arbitrary spacing values — must use --space-* tokens
- Never use gradients
- Never use decorative animations
- Never add dark mode (v1 only)
- Never create new components outside this system
- Never use hardcoded pixel values
- Never skip accessibility in implementations

---

*TerraLens — design-system.md v2.0 — April 2026*