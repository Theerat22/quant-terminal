---
name: Quant Terminal
description: Personal quantitative trading terminal with a drag-compose instrument-panel dashboard powered by Webull OpenAPI
colors:
  void-black: "#05060a"
  panel-surface: "#0f121b"
  panel-surface-deep: "#0a0c12"
  hover-surface: "#161a26"
  mid-surface: "#1e2332"
  lift-surface: "#2a3042"
  circuit-gray: "#222838"
  dim-indicator: "#7c869c"
  electric-mint: "#5eead4"
  electric-mint-dim: "#2dd4bf"
  electric-mint-glow: "#99f6e4"
  bull-green: "#34d399"
  bear-red: "#fb5b6b"
  body-text: "#e7ebf3"
typography:
  headline:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.025em"
  body:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Space Grotesk, system-ui, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 500
    letterSpacing: "0.05em"
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    fontFeature: '"tnum"'
rounded:
  sm: "6px"
  md: "8px"
  lg: "14px"
  xl: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "20px"
components:
  button-primary:
    backgroundColor: "{colors.electric-mint}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-primary-hover:
    backgroundColor: "{colors.electric-mint-glow}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.dim-indicator}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-ghost-hover:
    backgroundColor: "transparent"
    textColor: "{colors.body-text}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-confirm-buy:
    backgroundColor: "{colors.bull-green}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  button-confirm-sell:
    backgroundColor: "{colors.bear-red}"
    textColor: "{colors.void-black}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
  input-field:
    backgroundColor: "{colors.panel-surface-deep}"
    textColor: "{colors.body-text}"
    rounded: "{rounded.sm}"
    padding: "6px 8px"
  input-field-focus:
    backgroundColor: "{colors.panel-surface-deep}"
    textColor: "{colors.body-text}"
    rounded: "{rounded.sm}"
    padding: "6px 8px"
  card-panel:
    backgroundColor: "{colors.panel-surface}"
    textColor: "{colors.body-text}"
    rounded: "{rounded.lg}"
    padding: "0px"
---

# Design System: Quant Terminal

## 1. Overview

**Creative North Star: "The Instrument Panel"**

A personal trading terminal that looks like it was assembled by the person who uses it — not purchased. The aesthetic is aerospace-meets-command-line: near-black surfaces lit by a single electric-mint accent, a 32px engineering-grid backdrop, JetBrains Mono for every number that matters. Space Grotesk handles the chrome; the mono stack handles everything where precision is at stake.

Density is a feature. The user built this dashboard and knows every metric cold. Nothing explains itself. The interface trusts competence and rewards attention — a configurable instrument panel where every component exists because it earns its keep. The drag-resize grid is the defining affordance; the layout is personal, not prescribed.

The system rejects the two failure modes of financial UI: the retail-brokerage gamification of Robinhood (bright, rounded, candy-colored, built for dopamine loops), and the chart-maximalism of TradingView (every indicator visible at once, toolbar-heavy, information as overwhelming spectacle rather than readable signal). Here, information density is calibrated, not inflated.

**Key Characteristics:**
- Near-void ground (`#05060a`) with a 32px teal-tinted engineering grid at 6% opacity
- One accent color — electric mint (`#5eead4`) — used exclusively for active state, primary action, and live-data signal
- Monospace + tabular-num rendering for all data values; no mixing sans and mono in the same data cell
- Structural shadows that lift panels from the void; no tonal-layering approximation of depth
- Semantic P&L color vocabulary (`#34d399` / `#fb5b6b`) reserved strictly for gains and losses
- Reduced-motion handled globally at the root; animation is state feedback, never decoration

## 2. Colors: The Signal-in-the-Dark Palette

One accent color earns its brightness by scarcity. Everything else is depth.

### Primary
- **Electric Mint** (`#5eead4`): The sole accent. Used on: primary CTA buttons, active widget-shell icons, drag-handle hover, selected order type, edit-mode banner text, the header logo beacon. Prohibited on: inactive states, decorative flourishes, background fills.
- **Electric Mint Dim** (`#2dd4bf`): Fallback for the mint at lower opacity contexts (the grid placeholder border at 50%).
- **Electric Mint Glow** (`#99f6e4`): Button hover — one step brighter, not a gradient.

### Secondary
- **Bull Green** (`#34d399`): Gains only. P&L values, delta indicators, trend-up sparklines, BUY confirm button. Never used for general success states or icons unrelated to price movement.
- **Bear Red** (`#fb5b6b`): Losses only. P&L values, delta indicators, trend-down sparklines, SELL confirm button. Never used for generic errors.

### Neutral
- **Void Black** (`#05060a`): Body background. The base of the instrument panel.
- **Panel Surface** (`#0f121b`): Widget panel backgrounds (`bg-ink-700`).
- **Panel Surface Deep** (`#0a0c12`): Second-layer inputs, segmented control backgrounds, preview cards.
- **Hover Surface** (`#161a26`): Row hover states in data tables.
- **Circuit Gray** (`#222838`): All borders and dividers — the hairline that separates, never the line that decorates.
- **Dim Indicator** (`#7c869c`): Secondary labels, column headers, muted metadata, icons at rest.
- **Body Text** (`#e7ebf3`): Primary readable text. Near-white with a cool tint, not pure white.

### Named Rules
**The Scarcity Rule.** Electric mint appears on ≤15% of any given screen. Its readability in the dark comes from its rarity. A screen where mint appears on every icon, every border, and every label is a screen where nothing is a signal.

**The P&L Firewall.** Bull green and bear red are reserved exclusively for price movement semantics. Never use them for generic success/error UI, status badges, or icon color. A user who sees green expects a gain; violating that expectation erodes trust in the data.

## 3. Typography

**Primary Font:** Space Grotesk (Google Fonts, `--font-sans`), with `system-ui, sans-serif` fallback
**Data/Mono Font:** JetBrains Mono (Google Fonts, `--font-mono`), with `ui-monospace, monospace` fallback

**Character:** Space Grotesk brings geometric precision without coldness — sharp terminals, slightly condensed proportions that suit dense UI. JetBrains Mono is the natural data layer: designed for code, ideal for tabular financial figures. The pairing is contrast-on-a-single-axis: geometric sans for chrome, monospace for signal.

### Hierarchy
- **Headline** (Space Grotesk, 600 weight, 14px, tracking +0.025em): Widget titles, section headers, dialog headings. Always `text-white` or `text-white/90`.
- **Body** (Space Grotesk, 400 weight, 14px, 1.5 leading): Descriptions, help text, status messages. Always `text-white/80` or `text-muted`.
- **Label** (Space Grotesk, 500 weight, 11px, uppercase, tracking +0.05em): Column headers in data tables, form field labels. Always `text-muted`. Non-negotiable: if the label is uppercase, the tracking must be ≥0.05em.
- **Data** (JetBrains Mono, 400 weight, 14px, `font-feature-settings: "tnum"`): All numeric values — prices, P&L, quantities, percentages, timestamps. Tabular figures mandatory. No exceptions.
- **Micro** (Space Grotesk, 400 weight, 10–11px): Instrument type subtitles in Holdings rows, app subtitle in header. Use sparingly; don't create a fourth text layer when a third is already present.

### Named Rules
**The Mono Firewall.** Every number that can change at runtime renders in JetBrains Mono with tabular figures. This is not a style choice; it prevents layout shift when digits change width. Mixing `font-sans` into a data cell because it "looks cleaner" breaks column alignment. Forbidden.

## 4. Elevation

This system uses **structural shadows**, not tonal layering. Surfaces don't get lighter as they stack; they get the same near-black surface with a different shadow signature. The ground is void (`#05060a`); the engineering grid fills the negative space; panels lift off it with shadow.

### Shadow Vocabulary
- **Panel Shadow** (`0 1px 0 rgba(255,255,255,0.03) inset, 0 12px 40px -12px rgba(0,0,0,0.7)`): Applied to every widget panel. The inset top edge adds a faint brow highlight; the bottom shadow drives the lift. This is the only ambient shadow in the system.
- **Glow** (`0 0 0 1px rgba(94,234,212,0.25), 0 0 28px -6px rgba(94,234,212,0.35)`): Reserved for interactive state — a widget shell when it gains focus or active status. The ring is the mint accent; the diffused halo reads as live. Never applied at rest.
- **Grid Placeholder** (dashed border `rgba(94,234,212,0.5)` + `rgba(94,234,212,0.12)` fill): The react-grid-layout drop zone. Communicates "here" in the drag interaction without a full shadow.

### Named Rules
**The Flat-at-Rest Rule.** Shadows convey lift; glow conveys live. Nothing is decorated with shadow or glow at its default resting state unless it is a panel lifted off the grid or an element actively receiving real-time data. Adding a glow to a static badge "for style" is prohibited.

## 5. Components

### Buttons
**Shape:** Gently rounded (8px / `rounded-lg`). Enough to soften, not enough to feel consumer-friendly.
- **Primary** (`bg-signal/90 text-ink-900 font-semibold`): Electric-mint background, void-black text. Used for: Preview order (the terminal's single highest-stakes CTA). On hover: `bg-signal` (full opacity mint, one step brighter). Padding: `py-2 px-3`.
- **Edit Mode Toggle (Active)** (`border-signal/50 bg-signal/10 text-signal`): Mint-tinted ghost for the Editing mode state. The border and text communicate the active state; the fill is 10% mint.
- **Ghost** (`border-line text-muted hover:text-white`): For secondary actions and the cancel/edit path in the trade flow. No fill; border only.
- **Confirm Buy** (`bg-up/90 text-ink-900`): Green fill — reserved for confirmed BUY execution only.
- **Confirm Sell** (`bg-down/90 text-ink-900`): Red fill — reserved for confirmed SELL execution only.

### Segmented Controls
The BUY/SELL toggle and Order Type selector both use an inner-rail pattern: a `rounded-lg bg-ink-800 p-1` container with `rounded-md` pill items inside. Active item: semantic tint at 20% opacity (`bg-up/20 text-up` or `bg-down/20 text-down` for BUY/SELL; `bg-signal/15 text-signal` for order type). Inactive: `text-muted hover:text-white`. No underlines, no border-left strips.

### Cards / Panels (Widget Shell)
- **Corner Style:** 14px radius (`rounded-xl`)
- **Background:** `bg-ink-700/80` with `backdrop-blur-sm`
- **Shadow:** Panel Shadow (see Elevation)
- **Border:** `border border-line` — a single hairline in Circuit Gray
- **Internal structure:** Header (48px, drag handle + icon + title + remove button) / Content (flex-1, min-h-0 for overflow). Never nest a card inside a widget panel.

### Inputs / Fields
- **Style:** `bg-ink-800 border border-line rounded-md` — dark well, single-pixel hairline border
- **Text:** `font-mono text-sm text-white` — all inputs use the mono stack; numbers typed by the user are data
- **Focus:** `focus:border-signal/60` — mint border at 60% opacity, no glow ring
- **Placeholder:** `placeholder:text-muted` — must maintain ≥4.5:1 contrast with the input background. `#7c869c` on `#0a0c12` passes (~5.1:1).
- **Field labels:** 10px uppercase Space Grotesk in `text-muted`, above the input with a 4px gap

### Data Tables (Holdings, Quant Factors)
- **Header row:** 11px uppercase Space Grotesk, `text-muted`, `tracking-wider`, `border-b border-line`
- **Data rows:** 14px JetBrains Mono, `tnum`, right-aligned numbers, `text-white` for primary values, `text-muted` for secondary
- **Row hover:** `hover:bg-ink-600/60` — the hover surface at 60% to keep the row from feeling fully opaque
- **Row height:** `py-2.5` (10px top + bottom) — dense but touchable

### Navigation / Header
The top bar is `sticky top-0 z-40 border-b border-line bg-ink-900/80 backdrop-blur-md` — slightly more translucent than panels to feel like a physical top rail rather than a floating element. Logo: mono type in white + mint dot separator. Active symbol: pill `border-line bg-ink-800 font-mono text-xs`. Edit toggle: ghost or mint-tinted based on state.

### Widget Picker (Modal)
The widget picker is the only modal in the system. It uses framer-motion `opacity: 0→1` for the overlay and `y: 14→0, opacity: 0→1` for the panel — a 200ms ease-out reveal. The picker items use the card pattern at a lighter weight: `rounded-xl border border-line bg-ink-800/60 hover:border-signal/50 hover:bg-ink-600/60`. The icon badge uses `rounded-lg bg-signal/10 p-2 text-signal`.

### Signature Component: Widget Shell
The DashboardGrid widget shell is the atomic unit of the entire UI. Every information surface is a Panel + WidgetShell. The shell has two states: **Locked** (header shows icon + title only) and **Editing** (header shows drag handle + icon + title + remove button). The drag handle (`GripVertical`) is invisible until edit mode; the remove button (`X`) uses `hover:bg-down/15 hover:text-down` — the only place bear-red appears on a non-P&L element (it is a destructive action).

## 6. Do's and Don'ts

### Do:
- **Do** render every runtime number in JetBrains Mono with `font-variant-numeric: tabular-nums`. No exceptions for numbers shown to the user.
- **Do** use electric mint (`#5eead4`) only for the primary CTA, active/selected state indicators, and live-data signals. One signal, not a palette.
- **Do** keep bull green (`#34d399`) and bear red (`#fb5b6b`) strictly for price movement semantics — gains, losses, BUY confirm, SELL confirm. Never for generic UI success/error.
- **Do** separate information levels with `border-line` hairlines and `text-muted` labels rather than card nesting. Flat hierarchy with clear typographic signal.
- **Do** use `backdrop-blur-sm` on panel surfaces and `backdrop-blur-md` on the top bar only. Blur is structural (glass over the grid), not decorative.
- **Do** include `@media (prefers-reduced-motion: reduce)` alternatives for every transition; the global root rule handles this, so new transitions inherit it automatically.
- **Do** use the Panel + WidgetShell shell for every new information surface. Consistency in the shell vocabulary is what makes the drag-compose grid feel coherent.

### Don't:
- **Don't** use electric mint on inactive state icons, decorative borders, or background fills. If mint appears on more than three distinct elements in a viewport, at least one is wrong.
- **Don't** add border-left colored stripes to cards, list items, or callouts. Rewrite with a background tint or a full border.
- **Don't** build anything that resembles a Robinhood or retail brokerage surface: bright backgrounds, candy accent colors, rounded-full pill buttons on primary actions, illustrated empty states, gamification patterns. This is a precision instrument, not a consumer app.
- **Don't** replicate TradingView density patterns: multiple toolbar rows, indicator dropdowns stacked above charts, labels on every data point. Density here is data, not chrome.
- **Don't** use gradient text (`background-clip: text`). Single solid color for all text; emphasis via weight or mint color, never gradient.
- **Don't** nest a Panel inside a Panel. Widget panels are the terminal leaf node. Any inner surface needing containment uses a `bg-ink-800/70 rounded-lg border border-line` sub-section, never a second full Panel with its own shadow.
- **Don't** use display fonts or heavy tracking on numeric data. The mono stack is the only valid renderer for market data.
- **Don't** add ambient animation to idle elements. The only persistent animation in the system is the `pulseLine` beacon on the header logo — a live-data indicator. Everything else animates in response to user action or state change.
