# EIGHT by Calm

**A whole other eight hours.**

EIGHT is a speculative, future-facing concept for an entertainment platform designed for the sleeping mind: movies, series, live sport, learning, travel and personalised dreams, chosen at bedtime and paired with a soft EEG headband called EIGHT One.

This repository is an **interactive product prototype** for founders, scientific partners and investors.

> **Concept prototype.** Nothing here performs neurological stimulation, detects sleep or delivers dreams. Device readings, sleep data, live-event cues and dream imagery are simulated. Franchise titles (Avatar, Harry Potter, Interstellar and others) are illustrative future licensing concepts, not licensed partnerships, and all artwork is original. No payments are processed.

## Run it

```bash
npm install
npm run dev
```

Build: `npm run build` (output in `dist/`). No API keys or environment variables are needed.

## Deploy to Vercel

Import the repository in Vercel. The Vite preset is detected automatically (build `npm run build`, output `dist`). `vercel.json` rewrites deep links such as `/morning` to the SPA.

## The journey

| Area | Route | What it does |
|---|---|---|
| Onboarding | `/welcome` | Five cinematic screens, interest picker, simulated EIGHT One pairing. Skippable. |
| Home | `/` | Featured hero and eight streaming-style rails. |
| Explore | `/explore` | Search, category and intensity filters, saved items. State lives in the URL. |
| Detail | `/experience/:id` | Hero, trailer preview with live audio, intensity and atmosphere, save, Experience tonight. |
| EIGHT Live | `/live` | Simulated live and upcoming events with countdowns; schedule a night around one. |
| EIGHT Learn | `/learn`, `/learn/:id` | Waking practice quiz, streaks, overnight reinforcement scheduling, morning recall. |
| EIGHT Create | `/create` | Describe a dream, refine it, watch it generate, save or experience it tonight. |
| EIGHT One | `/device`, `/device/shop` | Simulated status, fit check, audio calibration (real tones), firmware, product page at £299 / $349. |
| Tonight | `/tonight/:id` | Preparation: soundscape, intensity, sleep protection, wearable status. |
| Bedtime | `/night` | Full-screen interface: artwork fades to dark, breathing emblem and waveform, five simulated stages, real ambient audio with volume and stop. |
| Morning | `/morning` | Simulated sleep summary and hypnogram, recall questionnaire, journal with dictation, Morning Replay. |
| My Nights | `/nights` | Calendar, cinematic timeline, sleep history, dreams, library, learning progress. |
| Membership | `/membership` | Standard / Premium / Ultimate and hardware, with a simulated checkout. |

## Presenter mode

Tap the **Concept prototype** pill (top of the screen), or press <kbd>`</kbd> / <kbd>Shift</kbd>+<kbd>P</kbd>. From there you can reset, skip onboarding, toggle the wearable, populate sample history, advance the bedtime stages, jump to morning, and follow a nine-step, three-minute demo script.

**Suggested 3-minute demo:** Onboarding (skip after screen 2) → Home → A Night on Pandora → Create → Live / Learn → EIGHT One → Tonight → Begin my night → advance stages from presenter mode → Good morning → write a sentence → Morning Replay → My Nights.

## How things are simulated

- **Audio:** soundscapes (rain, ocean, forest, space, dream pad) are synthesised live with the Web Audio API in `src/lib/audio.ts`. No audio files are used.
- **Generation:** EIGHT Create and Morning Replay are deterministic. They match the user's words to a curated library of pre-generated artwork and hand-written language (`src/lib/create.ts`). No AI service is called at runtime.
- **Sleep data:** plausible hypnograms come from a seeded generator (`src/lib/sleep.ts`).
- **Dictation:** uses the browser's built-in speech recognition where available (Chrome, Safari).
- **Persistence:** preferences, saves, creations, journal entries and nights are stored in `localStorage` (`eight.state.v1`).

## Design system

- **Colour:** a night palette. Deep midnight surfaces (`#050810`, `#080C18`, `#10172A`) under a soft night-sky gradient, with gentle white text (`#F2F4FA`) and secondary `#98A2B8`. Soft moonlight `#D9E2F8` is kept for primary actions and selected states. Artwork supplies the rest of the colour.
- **Type:** one calm voice. SF Pro on Apple devices, with Inter and Inter Tight as the web fallback. Titles are semibold sentence case with a soft kicker line (`src/components/TitleTreatment.tsx`). The widely spaced Montserrat wordmark is used only for the brand.
- **Components:** tokens are in `tailwind.config.js`, and buttons, chips and tags in `src/index.css` (components layer). The card family in `src/components/Cards.tsx` covers poster, landscape, wide feature, square, ranked Top 10 and grid tile.
- **Navigation:** a floating iOS tab bar with a raised Create button on mobile, and a Netflix / Apple TV style top bar with expanding search on desktop.
- **Motion:** spring transitions, parallax heroes and staged reveals. `prefers-reduced-motion` is respected.

## Stack

React 18, TypeScript, Vite, Tailwind CSS, Framer Motion, Lucide icons, React Router.

See [ASSETS.md](ASSETS.md) for the artwork manifest.
