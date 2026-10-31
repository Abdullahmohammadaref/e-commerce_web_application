# Design Tokens & UI Architecture: Karizma Middle East
**Aesthetic Direction**: High-End Architectural Lighting & Specification Commerce ("Light Luxury")  
**Implementation**: Native Scoped CSS (`<style scoped>`) + Global CSS Variables (`src/assets/main.css`) — Zero Tailwind CSS.

---

## 1. Global Geometric Law: Strict 90-Degree Sharpness

> [!IMPORTANT]
> **THE 0PX RADIUS INVARIANT:**  
> All surfaces, containers, buttons, product cards, form inputs, dialog modals, drawers, dropdowns, and status tags MUST enforce `border-radius: 0px`.  
> Rounded borders, pills, squircles, and floating soft bubbles are strictly prohibited across the entire Karizma design system.

---

## 2. Global CSS Custom Properties (`src/assets/main.css`)

```css
:root {
  /* Brand Colors */
  --kz-color-obsidian: #121110;
  --kz-color-dark-bronze: #1a1816;
  --kz-color-gold: #c5a880;
  --kz-color-gold-hover: #b8986d;
  --kz-color-canvas-bg: #fcfbf9;
  --kz-color-surface-white: #ffffff;
  
  /* Hairline Borders */
  --kz-color-border-hairline: #e5e0dc;
  --kz-color-border-subtle: #f0ebe7;
  
  /* Typography Colors */
  --kz-color-text-primary: #121110;
  --kz-color-text-muted: #8c827a;
  --kz-color-text-light: #ffffff;
  
  /* Status Colors */
  --kz-color-success: #2e7d32;
  --kz-color-success-bg: #e8f5e9;
  --kz-color-danger: #c62828;
  --kz-color-danger-bg: #ffebee;
  
  /* Geometry */
  --kz-radius-none: 0px;
  
  /* Typography Fonts */
  --kz-font-serif: 'Playfair Display', Georgia, serif;
  --kz-font-sans: 'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  --kz-font-mono: 'JetBrains Mono', 'Courier New', monospace;
}
```

---

## 3. Typography Rules

### 3.1 Primary Brand Serif (`--kz-font-serif`)
* **Application**: Luxury headlines, department banners, H1/H2 titles, and major pricing figures (`145.00 SAR`).
* **Attributes**: High contrast, elegant editorial serifs that establish an architectural heritage feel.

### 3.2 Clean Geometric Sans (`--kz-font-sans`)
* **Application**: Body copy, technical specifications, form inputs, button labels, and navigation links.
* **Attributes**: Clean legibility at high density, neutral character, excellent Arabic typographic pairing.

### 3.3 Monospaced Specification Accents (`--kz-font-mono`)
* **Application**: Uppercase technical luminaire attributes:
  - `CRI 98+`
  - `UGR < 10` (Ultra-low glare)
  - `3000K WARM WHITE`
  - `48V DC`
  - `IP67`
  - `Ø75mm CUTOUT`

---

## 4. Reusable Component Scoped CSS Patterns

### 4.1 Buttons
```vue
<template>
  <button :class="['kz-btn', `kz-btn--${variant}`]">
    <slot />
  </button>
</template>

<style scoped>
.kz-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  padding: 0.875rem 1.5rem;
  font-family: var(--kz-font-sans);
  font-size: 0.875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-radius: var(--kz-radius-none);
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color 0.2s, border-color 0.2s, color 0.2s;
}

/* Primary Conversion Button (Champagne Gold) */
.kz-btn--primary {
  background-color: var(--kz-color-gold);
  color: var(--kz-color-obsidian);
}
.kz-btn--primary:hover {
  background-color: var(--kz-color-gold-hover);
}

/* Secondary Button (Obsidian Black) */
.kz-btn--secondary {
  background-color: var(--kz-color-obsidian);
  color: var(--kz-color-surface-white);
}
.kz-btn--secondary:hover {
  background-color: #000000;
}

/* Outline / Ghost Button */
.kz-btn--outline {
  background-color: var(--kz-color-surface-white);
  color: var(--kz-color-obsidian);
  border-color: var(--kz-color-border-hairline);
}
.kz-btn--outline:hover {
  border-color: var(--kz-color-obsidian);
}
</style>
```

### 4.2 Form Inputs
```vue
<template>
  <div class="kz-input-group">
    <label v-if="label" class="kz-input-label">{{ label }}</label>
    <input class="kz-input" v-bind="$attrs" />
  </div>
</template>

<style scoped>
.kz-input-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}
.kz-input-label {
  font-family: var(--kz-font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--kz-color-obsidian);
}
.kz-input {
  width: 100%;
  padding: 0.75rem 1rem;
  font-family: var(--kz-font-sans);
  font-size: 0.875rem;
  color: var(--kz-color-obsidian);
  background-color: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  outline: none;
  transition: border-color 0.2s;
}
.kz-input:focus {
  border-color: var(--kz-color-gold);
}
.kz-input::placeholder {
  color: var(--kz-color-text-muted);
}
</style>
```

### 4.3 Product Card
```vue
<style scoped>
.kz-fixture-card {
  background-color: var(--kz-color-surface-white);
  border: 1px solid var(--kz-color-border-hairline);
  border-radius: var(--kz-radius-none);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  transition: border-color 0.2s;
}
.kz-fixture-card:hover {
  border-color: var(--kz-color-gold);
}
.kz-fixture-card__optical-badge {
  font-family: var(--kz-font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--kz-color-obsidian);
  background-color: var(--kz-color-canvas-bg);
  border: 1px solid var(--kz-color-border-hairline);
  padding: 0.2rem 0.4rem;
}
</style>
```

---

## 5. Bidirectional RTL / LTR Framework

To support default Arabic and toggleable English seamlessly without duplicate style sheets:
1. **CSS Logical Properties**:
   - Use `margin-inline-start` and `margin-inline-end` instead of `margin-left` / `margin-right`.
   - Use `padding-inline-start` and `padding-inline-end` instead of `padding-left` / `padding-right`.
   - Use `text-align: start` and `text-align: end` instead of `text-align: left` / `right`.
   - Use `inset-inline-end: 0` for sliding drawers.
2. **Root Switcher**:
   - The root document element toggles `dir="rtl"` (Arabic) or `dir="ltr"` (English). The layout flips automatically.
