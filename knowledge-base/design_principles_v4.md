# PredictX Design Principles

**Version:** 4.0
**Purpose:** Authoritative reference for AI coding agents making UI/UX decisions. This document is the single source of truth for design tokens, component specifications, layout patterns, and interaction standards. When generating designs, handoff specs, critiques, or accessibility audits — resolve all decisions against this document first.

---

## 0. Design Foundation — Material Design 3

**PredictX is built on Material Design 3 (M3).** M3 is the baseline design system. This document specifies PredictX-specific overrides, extensions, and product-level decisions that layer on top of M3.

**Resolution order for any design decision:**

1. **This document** — If a token, component spec, pattern, or rule is defined here, use it. PredictX-specific values always win.
2. **Material Design 3 guidelines** (https://m3.material.io) — For anything NOT explicitly covered in this document, fall back to M3 standards. This includes but is not limited to: component behavior, interaction patterns, elevation system, state layers, adaptive layout guidance, motion principles, iconography style, and any component not listed in Section 5.
3. **WCAG 2.1 AA** — Accessibility requirements apply universally regardless of M3 or PredictX guidance.

**What this means in practice:**
- If this document doesn't specify a component (e.g., chips, sliders, bottom sheets), build it per M3 specs using PredictX tokens for color, typography, and spacing.
- If this document doesn't specify a behavior (e.g., scroll behavior, navigation transitions, FAB placement), follow M3 guidance.
- M3 adaptive layout concepts (window size classes, canonical layouts, navigation patterns) are the structural foundation — Section 3 of this document refines them for PredictX products.
- M3 state layer system (hover, focus, pressed, dragged overlays) applies unless a component spec below defines explicit state colors.

---

## 1. Core Philosophy

Three pillars guide all design decisions. When pillars conflict, resolve in this priority order: Clarity > Empowerment > Intelligence.

| Pillar | Principle | Decision Test |
|--------|-----------|---------------|
| **Clarity First** | Be a lens of clarity for complex data | "Can a new user understand this in 5 seconds?" |
| **Intelligent Partnership** | AI augments human intelligence | "Is Cogent helpful without being intrusive?" |
| **Empowerment Through Control** | User holds the steering wheel | "Can the user override, undo, or customize this?" |

---

## 2. Design Token Registry

All styling MUST derive from these tokens. Never use arbitrary values, raw hex codes, or pixel values outside this registry.

### 2.1 Color Tokens

| Token | Value | Semantic Alias | Usage |
|-------|-------|----------------|-------|
| `--color-primary-base` | `#4A6BFE` | `color-primary` | Main action buttons, active states, links |
| `--color-primary-hover` | `#3B5CE6` | `color-primary-hover` | Hover state for primary elements |
| `--color-primary-active` | `#2D4DCC` | `color-primary-active` | Pressed/active state for primary elements |
| `--color-primary-disabled` | `#4A6BFE` at 40% opacity | `color-primary-disabled` | Disabled primary elements |
| `--color-white` | `#FFFFFF` | `color-surface` | Backgrounds (light mode), on-primary text |
| `--color-gray-50` | `#F7F8FA` | `color-surface-container` | Page backgrounds, card backgrounds on tinted surfaces |
| `--color-gray-100` | `#F1F2F5` | `color-surface-hover` | Hover state for surface elements |
| `--color-gray-200` | `#EAEBEE` | `color-border` | Borders, dividers, outlined cards |
| `--color-gray-500` | `#6B7280` | `color-text-secondary` | Secondary text, placeholder text, icons |
| `--color-gray-700` | `#374151` | `color-text-primary` | Primary headings, body text |
| `--color-gray-900` | `#111827` | `color-text-emphasis` | High-emphasis headings |
| `--color-success-base` | `#10B981` | `color-success` | Confirmation, positive trends, completed states |
| `--color-success-bg` | `#ECFDF5` | `color-success-surface` | Success alert backgrounds |
| `--color-warning-base` | `#F59E0B` | `color-warning` | Alerts, cautious actions, pending states |
| `--color-warning-bg` | `#FFFBEB` | `color-warning-surface` | Warning alert backgrounds |
| `--color-error-base` | `#EF4444` | `color-error` | Destructive actions, validation errors, error states |
| `--color-error-bg` | `#FEF2F2` | `color-error-surface` | Error alert backgrounds |

**Rules:**
- Always use `var(--token-name)` syntax — never `blue`, `red`, or raw hex.
- Semantic aliases (e.g., `color-primary`) are preferred in handoff specs; CSS variables (e.g., `--color-primary-base`) in code.
- State colors (hover, active, disabled) must use the corresponding state token — never darken/lighten manually.

### 2.2 Typography Tokens

**Font Family:** `--font-family-base: 'Inter', sans-serif;`

| Token | Size | Weight | Line Height | Letter Spacing | Usage |
|-------|------|--------|-------------|----------------|-------|
| `--font-display` | 3rem / 48px | 700 | 1.2 | -0.02em | Hero sections (rare) |
| `--font-h1` | 2.25rem / 36px | 700 | 1.25 | -0.01em | Page titles |
| `--font-h2` | 1.875rem / 30px | 600 | 1.3 | 0 | Section headers |
| `--font-h3` | 1.5rem / 24px | 600 | 1.35 | 0 | Card titles, modal headers |
| `--font-h4` | 1.25rem / 20px | 600 | 1.4 | 0 | Sub-section titles |
| `--font-body` | 1rem / 16px | 400 | 1.5 | 0 | Default paragraph text |
| `--font-body-medium` | 1rem / 16px | 500 | 1.5 | 0 | Emphasized body text, labels |
| `--font-sm` | 0.875rem / 14px | 400 | 1.45 | 0.01em | Secondary text, table cells |
| `--font-xs` | 0.75rem / 12px | 400 | 1.4 | 0.02em | Captions, timestamps, badges |

**Rules:**
- All sizes in `rem` — never `px` for font sizes.
- Line heights are unitless ratios.
- Maximum 3 font weights per screen to maintain hierarchy.

### 2.3 Spacing Tokens (4px Grid)

| Token | Value | Semantic Alias | Common Usage |
|-------|-------|----------------|--------------|
| `--spacing-0` | 0px | `spacing-none` | Reset |
| `--spacing-1` | 4px | `spacing-xs` | Inline icon gap, badge padding |
| `--spacing-2` | 8px | `spacing-sm` | Compact list items, input inner padding |
| `--spacing-3` | 12px | `spacing-md` | Default component internal padding |
| `--spacing-4` | 16px | `spacing-lg` | Container padding (mobile), card padding |
| `--spacing-5` | 20px | `spacing-xl` | Section padding on mobile |
| `--spacing-6` | 24px | `spacing-2xl` | Container padding (desktop), card gap |
| `--spacing-8` | 32px | `spacing-3xl` | Section separators, page margins |
| `--spacing-10` | 40px | `spacing-4xl` | Major section breaks |
| `--spacing-12` | 48px | `spacing-5xl` | Page-level top/bottom padding |

**Defaults:**
- Container padding: `--spacing-4` (compact), `--spacing-6` (expanded)
- Component internal gap: `--spacing-3`
- Card grid gap: `--spacing-4` (compact), `--spacing-6` (expanded)

### 2.4 Border Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--border-radius-sm` | 4px | Badges, chips, small tags |
| `--border-radius-md` | 8px | Buttons, inputs, small cards |
| `--border-radius-lg` | 12px | Cards, modals, panels |
| `--border-radius-xl` | 16px | Large feature cards, hero sections |
| `--border-radius-full` | 9999px | Avatars, circular buttons, pills |
| `--border-width-default` | 1px | Standard borders, dividers |
| `--border-width-focus` | 2px | Focus rings, active selections |
| `--border-color-default` | `var(--color-gray-200)` | Standard borders |
| `--border-color-focus` | `var(--color-primary-base)` | Focus rings |
| `--border-color-error` | `var(--color-error-base)` | Validation error borders |

### 2.5 Elevation & Shadow Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--shadow-none` | `none` | Flat elements on white backgrounds |
| `--shadow-sm` | `0 1px 2px 0 rgb(0 0 0 / 0.05)` | Cards (resting), subtle depth |
| `--shadow-md` | `0 4px 6px -1px rgb(0 0 0 / 0.1)` | Dropdowns, popovers, tooltips |
| `--shadow-lg` | `0 10px 15px -3px rgb(0 0 0 / 0.1)` | Modals, floating action buttons |
| `--shadow-xl` | `0 20px 25px -5px rgb(0 0 0 / 0.1)` | Full-screen overlays |

### 2.6 Motion & Animation Tokens

| Token | Value | Usage |
|-------|-------|-------|
| `--duration-instant` | 100ms | Hover/press state changes, icon swaps |
| `--duration-fast` | 200ms | Tooltips, small transitions |
| `--duration-normal` | 300ms | Modals entering, panel slides, page transitions |
| `--duration-slow` | 500ms | Complex layout shifts, chart animations |
| `--easing-enter` | `cubic-bezier(0, 0, 0.2, 1)` | Elements appearing (ease-out) |
| `--easing-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Elements leaving (ease-in) |
| `--easing-standard` | `cubic-bezier(0.4, 0, 0.2, 1)` | Elements moving position (ease-in-out) |

**Rules:**
- Show loading indicator for any operation > `--duration-slow` (500ms).
- Respect `prefers-reduced-motion: reduce` — disable all non-essential animation.
- Never auto-play animations on page load (except skeleton loaders).

---

## 3. Layout & Responsive Design

### 3.1 Window Size Classes

| Class | Width | Columns | Container Padding | Navigation |
|-------|-------|---------|-------------------|------------|
| **Compact** | < 600dp | 4 | `--spacing-4` (16px) | Bottom Navigation Bar |
| **Medium** | 600–839dp | 8 | `--spacing-6` (24px) | Navigation Rail (64px, collapsed) |
| **Expanded** | ≥ 840dp | 12 | `--spacing-6` (24px) | Navigation Drawer (240px, expanded) |

### 3.2 Navigation Selection Matrix

| Context | Compact | Medium | Expanded |
|---------|---------|--------|----------|
| Top-level (3–5 items) | Bottom Nav Bar | Navigation Rail | Navigation Rail |
| Top-level (5–7 items) | Bottom Nav Bar | Navigation Rail | Navigation Drawer |
| Complex (>7 items) | Modal Drawer | Standard Drawer | Standard Drawer |

### 3.3 Page Structure

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER (64px)  — Logo │ Search │ Cogent AI │ User Profile  │
├──────────────┬──────────────────────────────────────────────┤
│  SIDE NAV    │  MAIN CONTENT (12-column grid)               │
│  240px/64px  │                                              │
│              │  Content area uses --spacing-6 padding        │
│              │  Max content width: 1280px (centered)         │
└──────────────┴──────────────────────────────────────────────┘
```

- Side Navigation: persistent left panel for primary routing
- Top Header: global actions (search, Cogent AI assistant, notifications, user profile)
- Main Content: 12-column responsive grid, max-width 1280px

---

## 4. Home Page Pattern

The Home Page is the primary entry point for all PredictX applications. This pattern applies to all products unless explicitly overridden.

### 4.1 Zone Layout

```
┌─────────────────────────────────────────────────────────────┐
│  HEADER                                                      │
├──────────────┬──────────────────────────────────────────────┤
│              │  ZONE A: Insights & Actions (max 6 cards)     │
│   SIDE NAV   │  ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐            │
│              │  │Alert│ │Rec. │ │KPI  │ │Quick│            │
│  • Home      │  └─────┘ └─────┘ └─────┘ └─────┘            │
│  • Apps      ├──────────────────────────────────────────────┤
│  • Reports   │  ZONE B: Apps & Features                      │
│  • Favorites │  ┌─────────────────┐ ┌─────────────────┐     │
│  ───────────│  │ App Launcher    │ │ Recent Items    │     │
│  • Admin     │  └─────────────────┘ └─────────────────┘     │
└──────────────┴──────────────────────────────────────────────┘
```

### 4.2 Zone A: Insight Card Types

| Card Type | Icon | Color Treatment | Content |
|-----------|------|-----------------|---------|
| **Alert** | ⚠️ contextual | `--color-error-bg` or `--color-warning-bg` border-left accent | Anomalies, deadlines, threshold breaches |
| **Recommendation** | Cogent logo | `--color-primary-base` accent | AI-suggested actions with reasoning |
| **KPI** | Metric-specific | Neutral; trend arrow uses `--color-success-base` or `--color-error-base` | Key metric + trend + spark chart |
| **Quick Action** | Action-specific | `--color-gray-50` background | "Create Report", "Run Analysis" |
| **What's New** | ✨ | `--color-primary-base` at 10% opacity background | Feature announcements, release notes |

**Card Specifications:** `--shadow-sm`, `--border-radius-lg` (12px). Max 6 cards in Zone A. Horizontal scroll on compact viewports, 2×3 or 1×4 grid on expanded.

**Empty State:** "All caught up" message with subtle illustration. Use `--color-gray-500` text, `--font-sm`.

### 4.3 Zone B: Feature Access

| Component | Layout | Specification |
|-----------|--------|---------------|
| **App Launcher** | Icon grid, 4–6 columns | 48×48px icons, outlined single-color style, grouped by category |
| **Recent Items** | List, max 8 items | Timestamp + type indicator, `--font-sm` |
| **Reports & Dashboards** | Card grid with thumbnails | Category tabs, "See All" for >6 items |
| **Pinned/Favorites** | Drag-to-reorder list | Star icon toggle |

### 4.4 Side Navigation

| Property | Value |
|----------|-------|
| Width (expanded) | 240px |
| Width (collapsed) | 64px (icon-only) |
| Collapse trigger | Hamburger icon or viewport < 840dp |
| Active item style | `--color-primary-base` at 10% opacity background, `--color-primary-base` text |
| Sections | Primary (Home, Apps, Reports, Favorites) → Divider → Admin (role-gated, collapsed default) |

### 4.5 Responsive Behavior

| Viewport | Zone A | Zone B | Side Nav |
|----------|--------|--------|----------|
| Compact (<600dp) | Horizontal scroll, 1 row | Stacked full-width | Bottom nav or hamburger |
| Medium (600–839dp) | 2×2 grid | 2-column grid | Collapsed rail (64px) |
| Expanded (≥840dp) | 1×4 or 2×3 grid | 3–4 column grid | Expanded drawer (240px) |

---

## 5. Component Specifications

### 5.1 Buttons — `<px-button>`

**Props:** `type: 'primary' | 'secondary' | 'tertiary'`, `icon?: string`, `disabled?: boolean`, `loading?: boolean`, `size?: 'sm' | 'md' | 'lg'`

| State | Primary | Secondary | Tertiary |
|-------|---------|-----------|----------|
| Default | `--color-primary-base` bg, white text | `--color-gray-200` border, `--color-gray-700` text | Transparent, `--color-primary-base` text |
| Hover | `--color-primary-hover` bg | `--color-gray-100` bg | `--color-primary-base` at 8% bg |
| Active/Pressed | `--color-primary-active` bg | `--color-gray-200` bg | `--color-primary-base` at 12% bg |
| Disabled | 40% opacity, `cursor: not-allowed` | 40% opacity, `cursor: not-allowed` | 40% opacity, `cursor: not-allowed` |
| Loading | Spinner replaces icon/text, disabled interaction | Same | Same |

**Sizing:**

| Size | Height | Padding (H) | Font | Min Touch Target |
|------|--------|-------------|------|-----------------|
| `sm` | 32px | `--spacing-3` | `--font-sm` | 44×44px (add padding) |
| `md` | 40px | `--spacing-4` | `--font-body` | 44×44px |
| `lg` | 48px | `--spacing-6` | `--font-body-medium` | 48×48px |

**Placement:** Mobile = bottom of screen (thumb zone) or FAB. Desktop = top-right of containers.

**Accessibility:**
- Role: `button`
- Keyboard: `Enter` or `Space` to activate; `Tab` to focus
- Screen reader: Announces label + state ("Create Report, button" / "Save, button, disabled")
- Focus ring: `--border-width-focus` (2px) `--border-color-focus`

### 5.2 Input Fields — `<px-input-field>`

**Props:** `label: string`, `placeholder?: string`, `type?: 'text' | 'email' | 'password' | 'number'`, `disabled?: boolean`, `required?: boolean`, `errorMessage?: string`, `hint?: string`

| State | Border | Label | Helper Text |
|-------|--------|-------|-------------|
| Default | `--color-gray-200` | `--color-gray-500`, floats above on focus | `--color-gray-500`, `--font-xs` |
| Focused | `--color-primary-base`, `--border-width-focus` | `--color-primary-base` | — |
| Filled | `--color-gray-200` | `--color-gray-500`, floating | — |
| Error | `--color-error-base` border | `--color-error-base` | Error message in `--color-error-base` |
| Disabled | `--color-gray-200` at 50% | `--color-gray-500` at 50% | — |

**Appearance:** Outlined variant. Floating labels visible at all times. Border radius: `--border-radius-md`.

**Accessibility:**
- Role: `textbox`
- `aria-label` or visible `<label>` required
- `aria-describedby` links to hint/error text
- `aria-invalid="true"` on error state
- `aria-required="true"` when required
- Keyboard: `Tab` to focus, standard text input keys

### 5.3 Cards — `<px-card>`

**Props:** `title: string`, `padding?: boolean`, `elevation?: 'flat' | 'raised' | 'elevated'`

| State | Style |
|-------|-------|
| Resting | `--shadow-sm` on tinted bg OR `--border-color-default` outline on white bg |
| Hover (if interactive) | `--shadow-md`, slight translateY(-1px) with `--duration-fast` |
| Dragging | `--shadow-lg`, `--duration-instant` snap |

**Style:** `--border-radius-lg` (12px). Use outlined card on white backgrounds. Use elevated card only when dragging or on complex backgrounds.

**Accessibility:**
- If clickable: `role="button"`, `tabindex="0"`, keyboard-activated with `Enter`/`Space`
- If container only: use semantic heading for title (`<h2>`, `<h3>`, etc.)

### 5.4 Insight Cards — `<px-insight-card>`

**Props:** `type: 'alert' | 'recommendation' | 'kpi' | 'action' | 'news'`, `title: string`, `value?: string | number`, `trend?: 'up' | 'down' | 'neutral'`, `icon?: string`, `actionLabel?: string`

| State | Behavior |
|-------|----------|
| Default | `--shadow-sm`, type-specific color accent |
| Hover | `--shadow-md`, `--duration-fast` transition |
| Loading | Skeleton loader matching card dimensions |
| Empty | "No insights" placeholder, `--font-sm`, `--color-gray-500` |

### 5.5 Tabs — `<px-tabs>`

**Props:** `items: string[] | { label: string, icon?: string }[]`, `selectedIndex?: number`

| State | Style |
|-------|-------|
| Default tab | `--color-gray-500` text, no underline |
| Hover | `--color-gray-700` text |
| Active | `--color-primary-base` text, 2px bottom border in `--color-primary-base` |
| Disabled | `--color-gray-500` at 40% opacity |

**Accessibility:**
- Role: `tablist` container, `tab` for each item, `tabpanel` for content
- Keyboard: `Arrow Left/Right` to move between tabs, `Enter`/`Space` to activate
- `aria-selected="true"` on active tab

### 5.6 Spinner — `<px-spinner>`

**Props:** `size?: 'small' | 'medium' | 'large'`, `label?: string`

| Size | Dimensions | Usage |
|------|------------|-------|
| `small` | 16×16px | Inline, button loading |
| `medium` | 32×32px | Component loading |
| `large` | 48×48px | Page/section loading |

**Accessibility:** `role="status"`, `aria-label` describes what is loading. Use `aria-live="polite"` for screen reader announcements.

### 5.7 App Launcher — `<px-app-launcher>`

**Props:** `apps: AppItem[]`, `columns: 4 | 6`, `groupBy: 'category' | 'none'`

### 5.8 Recent Items — `<px-recent-items>`

**Props:** `items: RecentItem[]`, `maxItems: number (default 8)`, `showTimestamp: boolean`

---

## 6. Universal State Definitions

Every component must handle all applicable states. When implementing a new component, define each state below.

| State | Visual Treatment | Interaction |
|-------|-----------------|-------------|
| **Default** | Base appearance per component spec | Normal interaction |
| **Hover** | Subtle background shift or shadow increase, `--duration-instant` | Cursor: pointer (if interactive) |
| **Active/Pressed** | Darker shade, slight scale(0.98) | Action fires |
| **Focused** | `--border-color-focus` ring, 2px, 2px offset | Keyboard navigation |
| **Disabled** | 40% opacity, `cursor: not-allowed` | No interaction, removed from tab order |
| **Loading** | Skeleton loader or spinner replacing content | Interaction blocked |
| **Error** | `--color-error-base` border/text, error message below | User must correct |
| **Empty** | Centered illustration + guidance text + primary CTA | Guide user to populate |

---

## 7. Data Visualization (D3.js)

**Guiding Principle:** The data is the hero. No chart junk.

### 7.1 Chart Standards

| Aspect | Standard |
|--------|----------|
| Axes/gridlines | `--color-gray-200` for gridlines, `--color-gray-500` for axis labels |
| Data series | Vibrant palette; max 6 colors before grouping to "Other" |
| Hover | Tooltip: white bg, `--shadow-md`, `--border-radius-md`, shows precise values |
| Click/Tap | Highlight selected series (full opacity), dim others (30% opacity) |
| Zoom & Pan | Required for time-series; use `--easing-standard` for transitions |
| Animation | Chart enter: `--duration-slow`, `--easing-enter`; update: `--duration-normal` |

### 7.2 Accessibility

- Colorblind-safe palette (distinguishable at 4+ contrast levels)
- Pattern fills available as alternative to color-only encoding
- Screen reader: provide data table alternative
- Keyboard: arrow keys navigate data points, `Enter` for drill-down

---

## 8. AI Assistant — Cogent

| Aspect | Specification |
|--------|---------------|
| Entry Point | Header icon, `--color-primary-base`, subtle pulse animation (`--duration-slow` loop, respects `prefers-reduced-motion`) |
| Interface | Slide-in chat panel from right, `--duration-normal` + `--easing-enter`; renders charts/data inline |
| Tone | Professional, helpful, concise, proactive, insightful |
| Context-Awareness | Reads current view, active filters, recent actions; provides relevant suggestions |
| Transparency | Explains reasoning: "Based on the current filter..." with source links |

**Cogent UX Copy Voice:**
- First person plural ("We found…") for system messages
- Second person ("You might want to…") for suggestions
- Never robotic or overly formal
- Error states: empathetic + actionable ("We couldn't load that data. Try refreshing, or check your connection.")

---

## 9. Interaction & Accessibility Standards

### 9.1 Touch Targets (WCAG 2.2)

- Minimum interactive size: 44×44px (CSS pixels)
- Preferred: 48×48dp per M3 guidelines
- Fix for small visual elements: expand hit area with padding or `::after` pseudo-element

### 9.2 Thumb Zone (Mobile)

- Primary actions: bottom 40% of screen
- Destructive actions: top corners (harder to accidentally reach)

### 9.3 Focus Management

- All interactive elements must have visible focus indicator: `--border-color-focus`, `--border-width-focus`
- Focus order matches visual reading order (left-to-right, top-to-bottom)
- Modal focus trap: `Tab` cycles within modal; `Escape` closes modal and returns focus to trigger
- Route changes: move focus to new page heading or first interactive element

### 9.4 Color Contrast Requirements

| Element | Minimum Ratio | Token Pairs That Pass |
|---------|---------------|----------------------|
| Body text | 4.5:1 | `--color-gray-700` on `--color-white` = 9.7:1 ✅ |
| Secondary text | 4.5:1 | `--color-gray-500` on `--color-white` = 5.2:1 ✅ |
| Large text (≥24px) | 3:1 | All heading tokens pass ✅ |
| UI components | 3:1 | `--color-primary-base` on `--color-white` = 4.2:1 ✅ |

### 9.5 ARIA Landmark Structure

```html
<header role="banner">        <!-- Global header -->
<nav role="navigation">        <!-- Side nav -->
<main role="main">             <!-- Content area -->
<aside role="complementary">   <!-- Cogent panel -->
<footer role="contentinfo">    <!-- Page footer (if present) -->
```

---

## 10. Content & Tone (UX Writing Standards)

### 10.1 Voice Parameters

| Parameter | PredictX Standard |
|-----------|-------------------|
| Formality | Professional but approachable (not stiff, not casual) |
| Confidence | Confident and direct (no hedging: "might", "perhaps") |
| Technical level | Match user role — analyst gets technical terms, executive gets plain language |
| Humor | Minimal; only in delightful moments (onboarding, achievements), never in errors |
| Person | Active voice, second person ("You can…" not "It is possible to…") |

### 10.2 Copy Patterns

| Context | Pattern | Example |
|---------|---------|---------|
| CTA buttons | Verb + noun, sentence case | "Create report", "Save changes" |
| Error messages | What happened + why + fix | "Upload failed. The file exceeds 25 MB. Try a smaller file." |
| Empty states | What this is + why empty + how to start | "No reports yet. Create your first report to start analyzing data." |
| Confirmation dialogs | Action + consequence; buttons match the action | "Delete 3 reports? This can't be undone." → [Delete reports] [Keep reports] |
| Success messages | Brief confirmation + optional next step | "Report saved. Share it with your team?" |
| Loading states | What's happening | "Loading your dashboard…" |
| Tooltips | One sentence, no period | "Filter results by date range" |

### 10.3 Terminology Consistency

| Always Use | Never Use |
|------------|-----------|
| "Create" | "Add new", "Make" |
| "Delete" | "Remove" (unless removing from a list, not destroying) |
| "Save" | "Submit" (unless a form going to external system) |
| "Cancel" | "Go back", "Never mind" |
| "Search" | "Find", "Look up" |

---

## 11. Module Design Patterns

### 11.1 Dashboards (View Mode)

- Cards on responsive grid; critical information in first visible row
- Global filters (date range, entity) in persistent top bar below header
- Cross-filtering between widgets with visual selection cue (`--color-primary-base` at 10% overlay)
- Loading: skeleton cards matching widget dimensions
- Empty: per-widget empty state with contextual guidance

### 11.2 Studio (Edit Mode)

- Visually distinct: `--color-gray-50` background (vs. white in View mode)
- Persistent edit toolbar at top of content area
- Drag-and-drop widget arrangement with `--shadow-lg` on dragged item
- Properties panel: right sidebar, 320px width; changes apply in real-time
- Undo/Redo support (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z)

### 11.3 Admin Panels

- Two-column: sub-navigation left (240px), content right
- Data tables: sort, search, filter, pagination (25/50/100 per page)
- Forms: top-to-bottom single-column flow, primary action prominent, explicit save confirmation
- Destructive actions require confirmation dialog

---

## 12. CSS & Angular Architecture

### 12.1 CSS Rules

| Rule | Specification |
|------|---------------|
| Framework | Utility-first (Tailwind CSS) |
| Token adherence | All values from token registry; no magic numbers |
| Scoping | Component-scoped styles only (`::ng-deep` forbidden) |
| Inline styles | Forbidden |
| Override policy | Never override utility classes with custom CSS |
| Responsive approach | Mobile-first (`min-width` media queries) |
| Dark mode | Not currently supported; all designs target light mode |

### 12.2 Angular Project Decisions

These are PredictX-specific project choices. Standard Angular patterns apply for everything else — do not duplicate framework knowledge here.

| Decision | Standard |
|----------|----------|
| Change detection | Zoneless (`provideZonelessChangeDetection()`). zone.js excluded from polyfills. |
| Component strategy | All components: `changeDetection: ChangeDetectionStrategy.OnPush`, `standalone: true` |
| State in templates | All template-bound state must be Signals. Plain properties only for internal logic that doesn't render. |
| M3 component customization | Use `mat.*-overrides()` Sass mixins with PredictX tokens. Never target internal DOM classes (`.mat-mdc-*`). |
| Custom components on M3 | Consume `--mat-sys-*` system tokens so custom components inherit theming automatically. |
| ESLint enforcement | `prefer-standalone: error`, `prefer-control-flow: error`, `prefer-self-closing-tags: error`, `component-selector: error` |

---

## 13. Anti-Patterns (Never Do This)

### Layout
- ❌ Unique one-off page layouts — use established patterns
- ❌ Modals for multi-step workflows — use dedicated pages
- ❌ Generic link text ("Click Here", "Learn More")
- ❌ More than 6 insight cards in Zone A

### Components
- ❌ Detach/eject from core components for one-off variations
- ❌ Interactive elements nested inside tooltips or buttons
- ❌ Auto-playing videos or animations (except skeleton loaders)
- ❌ Missing empty/loading/error states for any component

### Styling
- ❌ Hard-coded hex codes, pixel values, or font sizes outside tokens
- ❌ Global CSS additions
- ❌ Custom CSS overriding utility classes
- ❌ Manual color darkening/lightening instead of state tokens

### Data Visualization
- ❌ 3D effects
- ❌ Overloaded charts (>6 series without filtering)
- ❌ Color-only encoding without pattern alternative

### Content
- ❌ Passive voice in UI copy
- ❌ Inconsistent terminology (mixing "Delete" and "Remove" for same action)
- ❌ Technical jargon in user-facing messages without context

---

## 14. Design Decision Checklist

When designing any new screen or component, validate against this checklist in order:

1. **Context:** What is the user trying to achieve? What's their role?
2. **Window class:** Which breakpoint(s) must this support? (Default: all three)
3. **Layout pattern:** Feed? List-detail? Dashboard? Admin table? (If not listed in Section 11, check M3 canonical layouts)
4. **Token compliance:** Every color, size, spacing, shadow, radius, and animation from the token registry?
5. **Component reuse:** Can existing `<px-*>` components handle this? (Prefer reuse over new components)
6. **M3 fallback:** If the component or pattern isn't in this document, does M3 define it? Use M3 spec with PredictX tokens.
7. **State completeness:** Default, hover, active, focused, disabled, loading, error, empty — all defined? (For states not specified here, apply M3 state layer system)
8. **Accessibility:** 44px touch targets? 4.5:1 contrast? Keyboard navigable? ARIA roles assigned? Focus order logical?
9. **Content:** Copy follows voice parameters? Sentence case? Active voice? Error messages have fix instructions?
10. **Responsive:** Works at compact, medium, and expanded? Navigation adapts per matrix?
11. **Cogent integration:** Does AI surface contextually? Is reasoning transparent? Can user override suggestions?
