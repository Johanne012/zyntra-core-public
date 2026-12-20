# ZYNTRA directory design system v1

Status: documents the current visual language and establishes tokens for incremental implementation. A complete visual/accessibility audit is still outstanding.

## Brand and interface principles

- Global, neutral, service-discovery product; avoid region-specific assumptions.
- Arabic is the default presentation and uses RTL; English uses LTR.
- Mobile-first layouts, clear form labels, visible keyboard focus, readable contrast, and explicit loading/empty/error states.
- Do not imply provider verification, payment protection, or service guarantees that the MVP does not offer.

## Core tokens (current values)

| Token | Value | Use |
|---|---|---|
| `--color-ink` | `#101b2b` | Header, hero, footer |
| `--color-lime` | `#b7f36b` | Primary action and focus accent |
| `--color-text` | `#172235` | Main text |
| `--color-muted` | `#667386` | Secondary text |
| `--color-surface` | `#ffffff` | Cards and panels |
| `--color-canvas` | `#f5f7fa` | Page background |
| `--color-border` | `#dce2e9` | Inputs and card borders |
| `--radius-control` | `10px` | Inputs and buttons |
| `--radius-card` | `16px` | Cards |
| `--radius-panel` | `20px` | Major panels |
| `--content-max` | `1200px` | Content width target |
| `--focus-ring` | `3px solid var(--color-lime)` | Keyboard focus |

## Component rules

- Buttons: one primary action per form; secondary actions remain visually quieter; disabled and pending states must be distinguishable.
- Inputs: persistent visible labels, semantic input types, validation constraints, and keyboard focus.
- Cards: use consistent border, radius, spacing, and content hierarchy; avoid implying ratings or verification where none exist.
- Status messages: use `role=status` / `aria-live=polite` for asynchronous feedback.
- Navigation: semantic links, keyboard reachable, and direction-aware.
- Responsive grids: collapse to one column on narrow screens; no horizontal scrolling at 320 CSS px.
- Bilingual content: all user-facing strings must be present in both language dictionaries; preserve RTL/LTR direction.

## Acceptance checks

- Token values are centralized in CSS custom properties and consumed by components.
- Contrast is measured for text, controls, focus indicators, and status states.
- Keyboard-only navigation works across public search, auth, provider dashboard, reporting, and moderation.
- Layout is checked at narrow mobile, tablet, and desktop widths.
- Reduced motion and zoom/reflow behavior are checked.
- A browser screenshot and test report are attached to the release evidence; static source inspection alone does not prove visual correctness.

## Current gap

The current stylesheet contains the documented colors/radii but still uses several literal values rather than a fully centralized token layer. The current preview is not yet supported by a completed accessibility or cross-browser visual test report.
