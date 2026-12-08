# The Eternal Promise — Red Foil Scratch-Off Countdown

Adds a tactile **crimson red scratch-off foil reveal** over the live wedding countdown timer so guests gently rub away the red metallic layer with their mouse or finger to uncover the ticking days, hours, minutes, and seconds—celebrated with a golden sparkle burst and gentle chime.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Your Phase 1 selections define the exact scratch interaction and reveal celebration below.

- **Confirmed Reveal Mechanic**: **Interactive red scratch-off foil revealing the countdown** — an HTML5 canvas coated in rich crimson-red metallic foil with champagne-gold trim sits over the countdown and erases smoothly wherever guests rub with a finger or mouse.
- **Confirmed Reveal Celebration**: **Golden sparkle burst and gentle chime on reveal** — once roughly 40% of the red foil is scratched away, the remaining veil dissolves cleanly, triggers a celebratory golden sparkle burst, and plays a soft acoustic chime.

---

### 1. Overview & Core Concept

- **What It Does**: Turns checking the wedding countdown into an intimate, playful keepsake moment inside the **Wedding Invitation** chapter. Guests see an engraved crimson-red foil banner inviting them to scratch it away; as they rub across it, the live countdown emerges underneath in real time.
- **Key Value**: Combines physical scratch-card nostalgia with the existing crimson wax seal and champagne gold visual identity, while ensuring keyboard and reduced-motion accessibility through a discreet accessible reveal button.

---

### 2. User Experience & Motion Design

- **Crimson Red Foil Surface**:
  - Warm crimson metallic gradient (`#8E1B24` → `#681018`) dusted with subtle gold foil grain and framed inside a `1px` champagne-gold hairline (`#D6B46C`).
  - Centered serif prompt (*"Scratch the crimson foil to reveal the countdown"*) rendered onto the canvas so it erases naturally alongside the red coating.
- **Smooth Pointer & Touch Erasing**:
  - Uses unified Pointer Events (`onPointerDown`, `onPointerMove`, `onPointerUp`) with `touch-action: none` on the scratch surface so mobile touch-dragging rubs smoothly without accidentally scrolling the page while scratching.
  - Employs soft-edged circular brush strokes (`destination-out` compositing) that connect smoothly between pointer points so fast swipes leave continuous, realistic scratch paths.
- **Automatic Threshold Reveal & Celebration**:
  - Periodically samples pixel transparency across the scratch canvas; once ~42% is cleared, the remaining red layer fades out smoothly (`opacity` transition), revealing the full live `Days · Hours · Minutes · Seconds` countdown.
  - Simultaneously fires the **golden sparkle burst** across the celebration canvas and plays a **gentle acoustic worship chime** (respecting the user's mute and SFX settings).
  - Includes a discreet, keyboard-focusable `"Tap to reveal"` accessible fallback link below the frame for non-pointer users or `prefers-reduced-motion`.

---

### 3. Key Product Decisions & Trade-Offs

- **Canvas Pointer Scratch-Off vs. Simple Click Toggle**
  - *Chosen Approach*: Render the crimson foil on an adaptive HTML5 `<canvas>` sized dynamically via `ResizeObserver` and erase with `destination-out` compositing.
  - *Why*: Delivers a genuine scratch-off reveal where guests actually uncover the ticking numbers beneath their fingertip or cursor.
  - *Alternatives Considered*: A simple click-to-flip card, which lacks the tactile scratch delight requested.

- **Auto-Complete Threshold (~42%) + Accessible Reveal Button**
  - *Chosen Approach*: Automatically dissolve the final remnants once ~42% is scratched and provide a quiet `"Tap to reveal"` fallback control.
  - *Why*: Prevents guests from having to painstakingly scrub tiny corners on mobile while keeping full keyboard/screen-reader accessibility.

---

### 4. Technical Architecture & Interaction Flow

```
┌─────────────────────────────────────────────────────────────────────────┐
│                WeddingCountdown (Invitation Chapter)                    │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  Layer 1 (Base): Live Ticking Countdown (Days · Hrs · Min · Sec)  │  │
│  ├───────────────────────────────────────────────────────────────────┤  │
│  │  Layer 2 (Overlay): Crimson Foil Scratch Canvas                   │  │
│  │   • Pointer/Touch Drag ──▶ destination-out brush strokes          │  │
│  │   • Cleared >= 42% (or accessible Reveal) ──▶ Fade out red veil   │  │
│  └─────────────────────────────────┬─────────────────────────────────┘  │
│                                    │ onRevealCelebrate()                │
└────────────────────────────────────┼────────────────────────────────────┘
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│             App Celebration Effects (Existing Engine & Canvas)          │
│  • PetalLightCanvas ──▶ Triggers golden sparkle starburst               │
│  • WeddingAudioEngine ──▶ Plays gentle acoustic chime (if SFX enabled)  │
└─────────────────────────────────────────────────────────────────────────┘
```
