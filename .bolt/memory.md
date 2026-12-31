# Project memory

## Product intent & audience

- Single-page New Year wish website: festive animations + a warm wish message.
- Audience: general visitors, likely shared via link (mobile + desktop).

## Brand personality & voice

- Celebratory, warm, elegant; short poetic lines (e.g. "Cheers to 365 new chances").

## Visual design & UX direction

- Dark night-sky theme with gold accents; shimmering gold headline ("Happy New Year 2026").
- Sequence: glowing countdown (5→1) over twinkling stars → celebration reveal.
- Canvas-drawn fireworks (unique bursts per launch), falling golden confetti.
- Text fades in piece by piece; pulsing glow effects; moon icon accent (lucide-react).
- Fully responsive; single page, no navigation.

## Decisions, constraints & rationale

- User explicitly required Next.js; project was converted from Vite React to Next.js App Router.
- Fireworks drawn live on canvas rather than pre-rendered/video for variety and lightness.
- Countdown acts as an engaging opener before the main wish reveal.
- Tailwind classes, lucide-react icons, `@/` path alias per `.bolt/prompt`.

## Open questions & assumptions

- Year shown is 2026 — confirm/update per New Year.
- No replay/skip control for the countdown yet; may be worth adding.
- No custom message personalization (name input) — possible future feature.