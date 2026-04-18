# Design Brief

## Direction

Minimalist Brutalism Golf Game — focused, no-nonsense 3D mini-golf UI with sharp contrast and sport energy.

## Tone

Brutalist minimalism with sport intensity — zero decoration, maximum clarity and pure function over form.

## Differentiation

Game UI overlays rendered as sharp-edged cards with vibrant golf green accents on charcoal, no gradients or shadows — crisp sport functionality.

## Color Palette

| Token      | OKLCH          | Role                              |
| ---------- | -------------- | --------------------------------- |
| background | 0.12 0 0       | Dark charcoal canvas              |
| foreground | 0.95 0 0       | Pure white text/icons             |
| card       | 0.16 0 0       | Slightly elevated UI cards        |
| primary    | 0.68 0.25 140  | Golf green accent                 |
| accent     | 0.68 0.25 140  | Active states, highlights         |
| border     | 0.25 0 0       | Sharp divider lines               |
| destructive| 0.55 0.22 25   | Error/warning states              |

## Typography

- Display: Space Grotesk — bold geometric for scores, stroke count, hole info
- Body: General Sans — clean labels, UI text
- Mono: Geist Mono — score display, technical numbers
- Scale: scores `text-4xl font-bold`, labels `text-xs font-semibold uppercase`, body `text-sm`

## Elevation & Depth

Pure contrast-based hierarchy; no shadows or depth effects — sharp 2px borders and dark/light contrast only.

## Structural Zones

| Zone       | Background | Border           | Notes                                        |
| ---------- | ---------- | ---------------- | -------------------------------------------- |
| Canvas     | 0.12 0 0   | —                | Full viewport 3D game render                 |
| HUD Score  | 0.16 0 0   | 2px primary      | Top-right card, golf green border           |
| HUD Power  | 0.16 0 0   | 2px primary      | Bottom bar, power meter with green fill      |
| Crosshair  | —          | primary outline  | Center reticle, no background               |

## Spacing & Rhythm

Compact density: 8px/12px gaps between HUD elements, 16px padding in cards, 0 margin on overlay elements.

## Component Patterns

- Score Card: dark bg, white text, golf green 2px border, no shadow
- Power Meter: dark bg, white frame, green fill bar
- Buttons: golf green background, charcoal text, 2px radius, no transition
- Aiming Reticle: green crosshair, center screen, no fill

## Motion

Entrance: instant (game focus), Hover: none (game overlay), Decorative: none (minimize distraction).

## Constraints

- No gradients, no glow effects, no opacity layering
- Radii: 0–2px only (sharp edges)
- Typography: bold weights for hierarchy
- High contrast WCAG AA+ on all text

## Signature Detail

Golf green accent (botanical hue 140, saturated chroma 0.25) on pure charcoal with white text — a sport-specific palette that avoids the generic tech aesthetic.
