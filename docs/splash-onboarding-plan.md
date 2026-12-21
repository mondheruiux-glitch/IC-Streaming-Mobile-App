# Splash motion and onboarding: implementation plan

Status: waiting for approval. Nothing is built yet.

## References (local Mobbin)
- **Netflix iOS Start** (`Mobile/Netflix_iOS_Start`): a poster collage inside a card, a headline over a fade, page dots, and one main button. Sign In sits top right.
- **Disney+ iOS Landing** (`Mobile/Disney__iOS_Mobile_Landing`): a poster wall fading into the background, the logo, one line of value, the main button, and a quieter Log In.
- **Netflix iOS Splash** (`Mobile/Netflix_iOS_Splash`): the logo alone on the brand background, with no text or spinner.
- Not used: the HBO Max, Headspace and Spotify flows are account forms, not intros. The app already has its sign-in screen.

## 1. Splash (every cold start, about 1.4 s)
Your design: the yellow mihrab arch and the "islam CHANNEL" wordmark, centred on ink `#131015`.

**No white flash.** `index.html` gets the same centred logo in plain HTML and CSS, so the first paint already looks like the splash. React then takes over, in the same position.

**Logo parts.** There is no vector logo in either project. I will redraw the arch as an SVG path traced to match `public/logo.png`: a yellow stroke with a pointed top. The wordmark stays as the PNG, cropped so the arch is cut off.

**Motion.** All on transform and opacity, with one easing (`[0.22, 1, 0.36, 1]`):

| Time | What happens |
|---|---|
| 0–550 ms | The arch draws itself from its base, up and over the point, using `pathLength`. |
| 350–750 ms | The wordmark slides 10 px from the left and is revealed left to right with a clip-path. |
| 550–850 ms | "CHANNEL" tracking eases from wide to normal. |
| 850–1150 ms | Hold. |
| 1150–1400 ms | The logo scales to 0.96 and fades. The next screen (Home or onboarding) fades in under it. |

**Other cases.**
- **Tap to skip:** a tap anywhere ends the splash at once.
- **Reduced motion:** a 300 ms fade only.
- **Warm starts:** no splash when the PWA comes back from the background, or on hash navigation.

## 2. Onboarding (first launch only, 3 pages + finish)
New file: `src/screens/Onboarding.tsx`. It is a full-screen overlay above the tabs, with no tab bar.

**Every page has:**
- the small logo top left, and **Skip** top right
- a swipeable pager: drag with a velocity threshold, and a spring of stiffness 420, damping 32, mass 0.5
- page dots, with the active one shown as a yellow pill
- a white pill button at the bottom: **Next**, or **Get started** on the last page

| # | Visual (real app data, no stock art) | Headline / line |
|---|---|---|
| 1 | Drifting poster wall from `sync.sections`, the same component as the sign-in backdrop. The LIVE badge pulses once. | **Islam Channel, live and on demand** / Watch the channel live, or catch up on series, films and documentaries. |
| 2 | A small version of the prayer arc with today's five times for the default city. The orb moves to "now". | **Prayer times wherever you are** / Daily times, Qibla and adhkar, with reminders before each prayer. Secondary button: **Use my location**. The browser asks for location; skipping keeps the default. |
| 3 | Three stacked cards fan out: a Continue Watching card with a progress bar, a My List ＋ that ticks, and a "Remind me" bell. | **Save it, get reminded, pick up where you left off** / Your list and progress stay on this device, and sync when you sign in. |
| Finish | The same page 3, with two buttons. | **Get started** (to Home) and **Sign in** (to `/account`, which is viewed only and never submitted). |

**Motion.** Headline and line rise 8 px and fade in, with a 40 ms stagger, each time a page settles. Each page's visual has one entrance only. Nothing loops except the slow poster drift, which reduced motion turns off.

**State.**
- A new `onboardedStore` (`ic_onboarded_v1`) in `src/lib/store.ts`. **Skip**, **Get started** and **Sign in** all set it.
- **Settings** gets a "Show intro again" row, so you can replay it.
- `#/?intro=1` forces it for testing.

## 3. Wiring
- `src/app/App.tsx` renders `<Splash />`, then `<Onboarding />` if not onboarded. Both sit over the existing tab and stack tree, which stays mounted underneath, so Home is ready when they leave.
- New files: `src/components/brand/LogoMark.tsx` (SVG arch + wordmark), `src/components/brand/Splash.tsx`, `src/screens/Onboarding.tsx`.
- Changed files: `index.html` (static first frame), `src/lib/store.ts`, `src/screens/Settings.tsx`, `src/styles/index.css` (small keyframes).

## 4. Checks
- `npm run build`.
- At 390×844 in the browser pane:
  - splash timing and tap to skip
  - the first frame matches the HTML
  - pager swipe and buttons, plus the Skip and Sign in routes
  - a reload after finishing goes straight to Home
  - the replay row in Settings works
  - reduced motion
- No sign-in, account creation or form submission. Location is requested only if you tap "Use my location" during testing; otherwise skipped.
- Reset the viewport to desktop afterwards.

## Open choices (defaults in bold)
- Splash on every cold start: **yes**, or first launch only.
- Page 2 location button: **include**, or leave location to the Prayer screen.
- Sign in on the last page: **yes**.
