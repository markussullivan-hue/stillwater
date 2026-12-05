# Stillwater — Calm Daily Companion & Gentle Movement PWA

Stillwater is a minimalist, installable iPhone-ready web app designed for people navigating Bipolar Type 2, AuDHD, and depression. It replaces noisy habit streaks and clinical trackers with a friend-like morning check-in ("How's things?"), an honored "I'm not in the mood" thumbs-up boundary, routine-anchored micro-invitations, and quiet, number-free checkmarks toward getting back on a bicycle.

---

### User Review & Critical Decisions

> [!IMPORTANT]
> Your choices from our design questions are locked in below. Review the flow and let me know if anything should shift before I begin building.

- **Confirmed — Number-Free Movement & Cycling**: Every movement and bicycle step uses a quiet, pressure-free checkmark only—no timers, distance logs, calorie counters, or broken-streak penalties.
- **Confirmed — Routine-Anchored Triggers**: Gentle suggestions attach to natural daily moments you already have (such as *After morning coffee* or *Midday pause*) rather than rigid hourly alarms.
- **Confirmed — Mood, Energy & Boundary Check-In**: Daily check-ins capture both Mood and Energy alongside a single-tap **"I'm not in the mood"** response that replies only with a calm thumbs-up and hides all task nudges.
- **Confirmed — Private On-Device Storage**: All check-ins, custom routine anchors, and bicycle checkmarks stay strictly in local browser storage on your device with zero sign-in required, plus optional JSON export/import for personal backups.
- **Confirmed — Date Format**: All dates across check-ins, history entries, and exports use **`DD-MM-YYYY`** format.
- **Platform Choice (Recommended Default)**: Built as an **installable iPhone Progressive Web App (PWA)** with iOS Safari *Add to Home Screen* instructions, offline support, and soft in-app notification banners (plus optional opt-in browser notifications).

---

### 1. Overview & Core Concept

- **What It Does**: Opens with a quiet, friend-like morning greeting presented as a soft notification card. From there, you can tap **"I'm not in the mood"** to receive only a warm thumbs-up with zero follow-up nudges, or gently log your current mood and energy to reveal 1–3 tiny, optional routine-anchored invitations (like a glass of water, stepping onto the porch, a short walk around the block, or rolling your bike out for a quiet spin).
- **Target Audience / Persona**: Designed specifically for neurodivergent (AuDHD) and Bipolar Type 2 needs—where executive dysfunction, demand avoidance, depression heaviness, or fluctuating energy make traditional "gamified" productivity and fitness apps feel overwhelming or counterproductive.
- **Key Value**: Respects low-capacity days without guilt while keeping a low-friction, welcoming path back to physical movement and cycling when capacity allows.

---

### 2. User Experience & Visual Design

- **Key User Flows**:
  1. **Soft Morning Greeting**: Opening the app reveals a calm notification-style greeting card (*"Morning. How's things?"*) tied to the current time of day.
  2. **The Thumbs-Up Boundary**: Tapping **"I'm not in the mood"** gently collapses all suggestions and displays only a quiet thumbs-up acknowledgment (*"Got it. 👍 Take the day gently."*). No nudges, no tasks, no advice. A subtle, unhurried link remains if you ever want to open the gentle list later in the day.
  3. **Mood & Energy Check-In**: Choosing to check in lets you tap one mood state (*Heavy*, *Low*, *Steady*, *Bright*, *Restless*) and one energy level (*Drained*, *Quiet*, *Balanced*, *Wired*), with an optional quiet note.
  4. **Routine-Anchored Gentle Invitations**: Based on your energy and your anchored routines (e.g., *With morning coffee*, *Afternoon air*, *Bicycle corner*), 1–3 ultra-manageable options appear as soft checkable rows (*"A glass of water"*, *"Short walk around the block — just enough to wake up a little"*, *"Dust off the saddle or roll the bike to the gate"*, *"Quiet pedal around the block"*). Tapping adds a soft checkmark—never a number.
  5. **Gentle History & Cycling Rhythm**: A calm calendar/dot timeline shows past check-ins (including thumbs-up boundary days treated with equal dignity) and quiet checkmarks for movement and bike days without streak counters.
  6. **Routines & iPhone Install Setup**: Customize your own routine anchors (e.g., swap coffee for tea), add or edit gentle movement steps, test the soft notification banner, export your local data, and view step-by-step iPhone *Add to Home Screen* instructions.

- **Visual Identity & Theme**:
  - *Aesthetic Direction*: Quiet botanical minimalism—inspired by overcast morning light, linen paper, and unhurried stillness. Zero gamification, zero harsh alert reds, zero badge clutter.
  - *Color Palette & Mood* (60-30-10 discipline, cool desaturated neutrals `<5%` saturation, WCAG AA $\ge 4.5:1$ text contrast):
    - **60% Canvas**: Soft Morning Mist (`#F4F6F4`) in Light Mode / Deep Moss Charcoal (`#151917`) in optional Evening Dark Mode.
    - **30% Structural Surfaces**: Calm Stone cards (`#FFFFFF` / `#EAEFEA` in Light; `#1E2421` in Dark) with subtle `1px` hairline borders (`#DCE2DC` / `#2D3531`).
    - **10% Accent**: Muted Eucalyptus Sage (`#46685A`) for primary focus, active tabs, and quiet checkmarks; Soft Slate Blue (`#576B7A`) for energy and reflection markers.
  - *Typography & Hierarchy*:
    - **Display / Greetings**: `Fraunces` (soft, humanist serif, `clamp(1.65rem, 3vw, 2.25rem)`, `text-wrap: balance`) for gentle greetings and section headers.
    - **UI & Muted Prose**: `Plus Jakarta Sans` (`15px–16px`, `1.6` line-height, muted ink `#2A322E` primary / `#56625C` secondary) for soothing readability without eye strain.
    - **Zero-Pill Metadata**: Dates, routine anchors, and timestamps render as clean unboxed text separated by `·` (no pill capsules or noisy status chips).
  - *Component Styling & Layout*:
    - **Mobile / iPhone Touch Ergonomics**: Full-width responsive cards (`rounded-2xl` to `rounded-3xl`), $\ge 44\times 44\text{px}$ tap targets on every check-in button and list row, and a compact bottom thumb-zone tab bar (`Today`, `Bicycle`, `History`, `Routines`) keeping fixed sticky bars $\le 15\%$ of viewport height.
    - **Desktop Presence**: Expands cleanly into a balanced two-column workspace (`max-w-5xl` container) with the Morning Greeting & Mood/Boundary card alongside the Routine-Anchored Invitations and Bicycle Corner.

- **Interactive Feedback & Motion**:
  - Soft `150ms–200ms` transitions (`cubic-bezier(0.16, 1, 0.3, 1)`) using only `opacity` and `transform`, fully respecting `prefers-reduced-motion`.
  - Soft, non-intrusive floating notification card for greeting previews and routine reminders (auto-settles softly without harsh sounds or jarring shake animations).

---

### 3. Key Product Decisions & Trade-Offs

- **Decision 1: Strict "Not in the Mood" Circuit Breaker**
  - *Chosen Approach*: Tapping **"I'm not in the mood"** writes a valid daily entry (`notInMood: true`), renders only a calm thumbs-up confirmation, and suppresses all task cards and prompts for the day unless manually reopened.
  - *Why*: For AuDHD demand avoidance and depressive episodes, even "helpful" suggestions can trigger guilt or shutdown. Honoring the boundary builds long-term trust in the app.
  - *Alternatives Considered*: Showing softer "backup" tasks anyway — rejected because it breaks the user's explicit rule that it must only give a thumbs-up.

- **Decision 2: Micro-Stepped Bicycle Ladder Without Numbers**
  - *Chosen Approach*: Cycling sits alongside micro-steps (*"Check tire pressure"*, *"Sit on the bike or roll outside"*, *"Short spin to the corner"*, *"Easy ride"*) using quiet checkmarks only.
  - *Why*: Zero-number checkmarks remove comparison anxiety and Bipolar energy-crash guilt after high-energy days, letting you rebuild the bicycle habit purely through gentle consistency.
  - *Alternatives Considered*: Minute timers or GPS mileage — rejected per user preference.

- **Decision 3: On-Device Local Persistence + Installable iPhone PWA**
  - *Chosen Approach*: Store all data in `localStorage` with structured JSON export/import, paired with `vite-plugin-pwa`, offline caching, and a dedicated iOS Safari *Add to Home Screen* guide.
  - *Why*: Instant zero-latency opening in the morning, complete privacy for sensitive mental health check-ins, and native-feeling standalone launch on iPhone without needing an App Store build or login screen.
  - *Alternatives Considered*: Cloud database with user accounts — rejected to preserve instant privacy and zero-friction morning access.

---

### 4. Technical Architecture & Data Strategy *(Technical Reference)*

- **Architecture & Component Diagram**:

```text
┌──────────────────────────────────────────────────────────────────────┐
│                     Browser / iPhone PWA Shell                       │
│  (Service Worker Offline Cache · Web App Manifest · Soft Theme Mode) │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
                                   ▼
┌──────────────────────────────────────────────────────────────────────┐
│                  Local Companion Store (localStorage)                │
│  · Daily Check-Ins (date, mood, energy, notInMood, note, checkmarks) │
│  · Routine Anchors (coffee, midday, evening) & Custom Gentle Steps   │
│  · App Preferences (theme, gentle notification opt-in, display name) │
└──────────────────────────────────┬───────────────────────────────────┘
                                   │
         ┌─────────────────────────┼─────────────────────────┐
         ▼                         ▼                         ▼
┌──────────────────┐    ┌─────────────────────┐   ┌────────────────────┐
│  Soft Notification│    │  Responsive App     │   │  PWA Install &     │
│  Banner Layer     │    │  Shell & Tab Views  │   │  iOS Guide Sheet   │
│  (Non-intrusive   │    │  · Today (Check-In  │   │  (Standalone check │
│   toast + Web     │    │    & Thumbs-Up Mode)│   │   & Safari Add-to- │
│   Notification)   │    │  · Bicycle Corner   │   │   Home instructions│
└──────────────────┘    │  · Quiet History    │   └────────────────────┘
                        │  · Routines & Data  │
                        └─────────────────────┘
```

- **Data Model & State**:
  - **`DailyEntry`**: Keyed and displayed as `DD-MM-YYYY`, storing `notInMood` boolean, optional `mood` (`heavy | low | steady | bright | restless`), optional `energy` (`drained | quiet | balanced | wired`), optional `note`, and `completedStepIds` (array of quiet checkmark IDs).
  - **`RoutineAnchor`**: Represents a natural daily trigger (e.g., *With morning coffee*, *Midday pause*, *Evening wind-down*) with time-of-day window and gentle label.
  - **`GentleStep`**: Represents a single manageable action (hydration, short walk around the block, stepping outside, or cycling ladder step) linked to an anchor and optional minimum energy comfort level (`any`, `quiet`, `steady`).
  - **`AppSettings`**: Stores user's optional first name for the morning greeting, light/evening theme preference, soft notification preference, and whether the iPhone install prompt was dismissed.

- **Interactive Component & State Mapping**:
  - **Morning Greeting & Check-In Card**: Reads today's `DailyEntry`. Renders **"I'm not in the mood"** (sets `notInMood: true`, clears active nudges, shows calm thumbs-up view) or Mood + Energy selector chips (updates today's entry and smoothly reveals matched routine-anchored invitations).
  - **Routine-Anchored Invitations List**: Groups `GentleStep` items under active `RoutineAnchor` headers; clicking any row toggles its ID in `completedStepIds` with a soft sage checkmark transition.
  - **Bicycle Corner View**: Dedicated calm space showing the cycling readiness ladder (from simply checking the bike or rolling down the driveway to an easy ride), allowing custom bike steps and viewing quiet ride checkmarks across recent weeks without numbers or streaks.
  - **Quiet History View**: Clean day-by-day reflection list and gentle 28-day visual grid distinguishing *Thumbs-up rest days*, *Checked-in days*, and *Movement / Bike checkmark days* with optional note editing.
  - **Routines & Settings View**: Add/edit/remove routine anchors and gentle tasks, toggle light/evening soothing theme, trigger a preview of the soft notification banner (or enable browser notifications), open the iOS install guide, and export/import JSON backups.
