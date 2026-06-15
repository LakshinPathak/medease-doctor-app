---
name: DoctorApp
description: India's trusted healthcare appointment platform
colors:
  clinical-teal: "#0D9488"
  clinical-teal-light: "#2DD4BF"
  surface-white: "#FFFFFF"
  surface-secondary: "#F5F7F7"
  surface-muted: "#F0F2F2"
  surface-accent: "#F0F9F8"
  ink-primary: "#111111"
  ink-secondary: "#5F6B6A"
  border-default: "#E2E8E7"
  status-approved: "#10B981"
  status-pending: "#F59E0B"
  status-cancelled: "#EF4444"
  status-draft: "#6B7280"
  dark-bg: "#0A0F0E"
  dark-surface: "#111816"
  dark-teal: "#2DD4BF"
  dark-ink: "#F0F5F4"
  dark-muted: "#8CA3A0"
  dark-border: "#253331"
typography:
  display:
    fontFamily: "Inter, system-ui, -apple-system, sans-serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "16px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.clinical-teal}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.xl}"
    padding: "12px 32px"
  button-primary-hover:
    backgroundColor: "#0B8278"
  button-outline:
    backgroundColor: "transparent"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xl}"
    padding: "12px 32px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.xl}"
    padding: "8px 12px"
  card-default:
    backgroundColor: "{colors.surface-white}"
    rounded: "{rounded.xl}"
    padding: "16px"
  input-default:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-primary}"
    rounded: "{rounded.xl}"
    padding: "12px 16px"
  chip-default:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.ink-secondary}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  chip-selected:
    backgroundColor: "{colors.surface-accent}"
    textColor: "{colors.clinical-teal}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
---

# Design System: DoctorApp

## 1. Overview

**Creative North Star: "The Competent Receptionist"**

This system speaks with the voice of a highly competent medical receptionist: warm but never casual, efficient but never cold. Every surface communicates "this system works" through restraint and clarity. Information density is high — patients are task-oriented, and the UI gets out of their way.

The aesthetic rejects the busy, ad-heavy style of Indian health portals (Practo, 1mg), the playful wellness-app aesthetic of lifestyle health tools, and the generic SaaS hero-metric pattern that saturates AI-generated dashboards. It also explicitly avoids gradient text, glassmorphism used decoratively, and the teal→purple→cyan gradient palette that defines AI-generated health UIs.

**Key Characteristics:**
- Restrained color strategy: tinted teal neutrals + one accent ≤10%
- Single font family (Inter) across all surfaces — no display/body pairing
- Semantic status vocabulary: approved (emerald), pending (amber), cancelled (red), draft (gray)
- Professional density: compact tables, tabular numbers, minimal whitespace
- State-conveying motion only: no decorative animation, no choreographed page loads

## 2. Colors

A clinical palette built on tinted teal neutrals. The primary accent (#0D9488) carries trust and medical authority; it appears on primary actions, active selections, and the brand mark — nowhere else.

### Primary
- **Clinical Teal** (#0D9488): Primary actions, active selections, brand icon background, and link emphasis. Reserved for ≤10% of any screen surface.

### Neutral
- **Ink Primary** (#111111): All headings, body text, and data values. Maximum contrast against white surfaces.
- **Ink Secondary** (#5F6B6A): Supporting labels, meta text, and muted copy. Teal-tinted warm gray.
- **Surface White** (#FFFFFF): Primary content background.
- **Surface Secondary** (#F5F7F7): Alternate section backgrounds, sidebar panels.
- **Surface Muted** (#F0F2F2): Icon containers, stat card backgrounds, disabled surfaces.
- **Surface Accent** (#F0F9F8): Selected chip backgrounds, teal-tinted highlight areas.
- **Border Default** (#E2E8E7): Card borders, dividers, table rules. Teal-tinted to avoid cold gray.

### Semantic
- **Status Approved** (#10B981): Confirmed bookings, success states.
- **Status Pending** (#F59E0B): Awaiting approval, in-progress indicators. Pulses with 2s ease-in-out.
- **Status Cancelled** (#EF4444): Rejected bookings, destructive actions, error states.
- **Status Draft** (#6B7280): Inactive, unassigned, or placeholder states.

### Named Rules
**The One Voice Rule.** The primary teal accent is used on ≤10% of any given screen. Its rarity is the point. Every non-status color is a teal-tinted neutral; no violet, purple, cyan, or multi-hue gradients anywhere in the product UI.

## 3. Typography

**Body Font:** Inter (with system-ui, -apple-system, sans-serif)

**Character:** One family, multiple weights. Product UI doesn't need a display/body split. Inter carries everything from hero headings to table labels with clean tabular figures for data alignment.

### Hierarchy
- **Display** (700, 3rem–4.5rem clamp on landing page only, line-height 1.1): Hero heading on landing page. Never in product UI.
- **Headline** (700, 1.875rem / 30px, line-height 1.2): Page headings (h1) in dashboards. "Welcome back, {name}".
- **Title** (600, 1.125rem / 18px, line-height 1.4): Card titles, section headings, modal titles.
- **Body** (400, 0.875rem / 14px, line-height 1.6): All descriptive text, table cell content. Max line length: 65–75ch for prose.
- **Label** (500, 0.75rem / 12px, tracking 0.05em, uppercase): Table headers, stat labels, form labels. Always uppercase with wide tracking.

### Named Rules
**The Tabular Rule.** All numeric values (stats, counts, rates, dates) use `font-variant-numeric: tabular-nums` for proper column alignment. No exceptions.

## 4. Elevation

A three-layer shadow system. Surfaces are flat at rest. Shadows appear as a response to state (hover, interaction, elevation).

### Shadow Vocabulary
- **Card resting** (`0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.06)`): Default state for all cards and containers.
- **Card hover** (`0 2px 8px rgba(0,0,0,0.06), 0 4px 16px rgba(0,0,0,0.04)`): Interactive cards on hover. Paired with `translateY(-1px)` for tactile lift.
- **Elevated** (`0 4px 12px rgba(0,0,0,0.08), 0 8px 32px rgba(0,0,0,0.04)`): Modals, dropdowns, popovers, hero image container.

### Named Rules
**The Flat-By-Default Rule.** Surfaces are flat at rest. Shadow appears only on hover or focus, never decoratively. The elevation conveys state, not decoration.

## 5. Components

### Buttons
- **Shape:** Gently curved edges (14px / xl radius)
- **Primary:** Clinical Teal background, white text, 12px 32px padding. Subtle shadow (`shadow-primary/15`).
- **Hover:** `translateY(-1px)` lift. Darkened teal background. Shadow deepens.
- **Focus:** Ring at 2px offset in primary color with 20% opacity.
- **Secondary / Ghost:** Transparent background, border on secondary. Ghost uses muted-foreground text, no border.
- **Destructive:** Red text only, ghost variant. Never a red-filled button.

### Chips (Specialization Selectors)
- **Unselected:** White background, muted border, secondary text. Lucide icon + label.
- **Selected:** Teal-tinted accent background, primary-colored text and border.
- **Interaction:** Border shifts to `primary/30` on hover.

### Cards / Containers
- **Corner Style:** Gently curved (14px / xl radius)
- **Background:** Surface White with teal-tinted border
- **Shadow Strategy:** Card resting at rest, card hover on interaction (see Elevation)
- **Internal Padding:** 16px (md spacing) standard, 24px (lg) for hero cards

### Inputs / Fields
- **Style:** White background, teal-tinted border, 14px radius, 44px height
- **Focus:** 2px ring in `primary/20`, border shifts to `primary/40`
- **Placeholder:** Muted-foreground color. Must meet 4.5:1 contrast.

### Navigation (Top Bar)
- **Style:** Sticky, glass effect (`rgba(255,255,255,0.88)` + `blur(20px)`), bottom border
- **Height:** 64px fixed
- **Brand mark:** Teal icon box (36px rounded-xl) + "Doctor" black + "App" teal wordmark
- **Actions:** Ghost buttons for navigation, primary filled for CTA

### Status Indicators
- **Style:** 8px dot + text label. Dot color from semantic palette.
- **Pending:** 2s ease-in-out opacity pulse (0.5–1.0). Conveys state, not decoration.
- **Reduced motion:** Pulse disabled; static dot only.

## 6. Do's and Don'ts

### Do:
- **Do** use a single teal accent for all primary actions. Rarity = trust.
- **Do** use Lucide icons exclusively. No emoji, no inline SVG for common UI patterns, no mixed icon libraries.
- **Do** use tabular-nums on all numeric displays for column alignment.
- **Do** use status dots (8px circles) with semantic colors for booking state. Pending pulses; approved/cancelled do not.
- **Do** use skeleton loading states, not spinners, for content areas.
- **Do** provide empty states with icon + message + action for every data list.
- **Do** use `text-wrap: balance` on headings h1–h3.
- **Do** respect `prefers-reduced-motion`: disable all animation, set opacity to 1, remove transforms.

### Don't:
- **Don't** use gradient text (`background-clip: text` + gradient). Prohibited everywhere. Use solid color emphasis.
- **Don't** use violet, purple, or cyan gradients. These are the most recognizable AI color palette tells.
- **Don't** use numbered section markers (01 / 02 / 03) as scaffolding. Numbers only when sequence carries real information.
- **Don't** use tiny uppercase tracked eyebrow text above every section heading. One per page maximum if at all.
- **Don't** use `border-left` or `border-top` greater than 1px as a colored stripe accent on cards.
- **Don't** use glassmorphism decoratively. The navbar glass effect is functional (sticky header readability); no other glass.
- **Don't** use emoji for UI elements. All icons are Lucide React components.
- **Don't** use identical card grids (same-sized cards with icon + heading + text repeated). Vary the layout.
- **Don't** animate images on hover. If a card needs hover feedback, animate background, border, or shadow — never the image.
- **Don't** use hero-metric templates (big number, small label, gradient accent) for stat cards. Keep stats compact and functional.
