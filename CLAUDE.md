# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Critical: Expo SDK versioning

**Always read the exact versioned docs before touching Expo/RN packages:** https://docs.expo.dev/versions/v54.0.0/

Use `npx expo install <package>` — never `npm install` directly for Expo/RN packages.

After any package change, run `npx expo-doctor` and confirm **18/18 checks pass** before starting the server.

Known SDK constraints that have caused breakage:
- `react` must be **19.1.0**, `react-native` must be **0.81.5**
- Do **not** install `react-native-reanimated` or `react-native-gesture-handler` — removed due to Expo Go native binary mismatches; all animations use `react-native`'s built-in `Animated` API

## Dev commands

```bash
npx expo start          # start Metro + dev server (LAN mode)
npx expo start --clear  # wipe Metro cache (use after package changes)
npx expo-doctor         # verify SDK compatibility (must be 18/18)
npx expo install --fix  # auto-correct package versions
npx tsc --noEmit        # type-check without building
```

No test runner or linter is configured.

## Architecture

### Routing
Expo Router v6 (file-based). Entry point `expo-router/entry` in `package.json`.

```
app/
  _layout.tsx        # Root: loads fonts, hides splash, wraps tree in AppProvider
  onboarding.tsx     # Multi-step onboarding (name → interests → streak goal → auth)
  (tabs)/
    _layout.tsx      # Tab bar (Today / Progress / Leaderboard / Profile)
    index.tsx        # Today screen — daily challenges + streak goal modal
    progress.tsx     # Monthly heatmap + streak stats
    leaderboard.tsx
    profile.tsx      # Settings, theme, streak goal picker
```

### State — AppContext

`context/AppContext.tsx` is the single source of truth. Persisted to AsyncStorage under key `nudgego_v2`. Consumed everywhere via `useApp()`.

Key exported constants:
- `XP_PER_LEVEL_CONST = 100` — XP per level
- `MILESTONE_XP_MAP` — bonus XP at streak milestones 3/7/14/30
- `STREAK_GOAL_DURATIONS`, `STREAK_GOAL_XP`, `NEXT_STREAK_GOAL` — streak challenge system
- `type StreakGoal = 3 | 7 | 14 | 30`

Key state fields (all persisted):
- `xp`, `streak`, `completedIds[]`, `completionDates[]` — core progress
- `fullCompletionDates[]` — days where all 3 daily challenges were finished (used for gold heatmap cells)
- `streakGoal`, `streakGoalClaimed` — user's active streak duration challenge
- `theme: 'system' | 'dark' | 'light'` — appearance preference
- `colors: ColorPalette` — computed field (not persisted), derived from `theme` + `useColorScheme()`

Key derived/computed values on `AppState`:
- `level` — `Math.floor(xp / XP_PER_LEVEL_CONST) + 1`
- `streakGoalReached` — `streak >= streakGoal && !streakGoalClaimed`
- `colors` — `LightColors` or `DarkColors` based on effective theme

### Theming pattern

Every screen and component must respond to theme changes. The required pattern:

```tsx
import { useMemo } from 'react';
import { type ColorPalette } from '../constants/Colors';
import { useApp } from '../context/AppContext';

export function MyComponent() {
  const { colors } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  // ...
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    container: { backgroundColor: c.bg.surface1 },
    // ...
  });
}
```

**Never** use the static `Colors` import for anything that renders on screen — it's dark-only and won't respond to theme changes. `Colors` is kept only for backward compat.

### Design tokens

- `constants/Colors.ts` — `DarkColors` and `LightColors` implementing `ColorPalette`. Namespaces: `bg`, `text`, `brand`, `accent`, `semantic`, `border`.
- `constants/Typography.ts` — spread into StyleSheet (`...Typography.h1`, `.body`, `.bodySm`, `.bodyLg`, `.h2`, `.h3`, `.button`, `.overline`). Font families: `Sora_800ExtraBold`, `Sora_600SemiBold`, `Inter_400Regular`, `Inter_600SemiBold`.
- `constants/Spacing.ts` — `Spacing.*` (4px base scale), `Radius.*` (card, pill, button, sheet).

### Challenge data

`constants/challenges.ts` — static array of `Challenge` objects. Each has `id`, `title`, `description`, `emoji`, `category`, `pace` (`Gentle | Bold`), `durationMin`, `xp`, `proTip`. `getTodaysChallenge()` picks deterministically by day-of-year. The Today screen uses the main challenge + 2 bonus challenges (index+1, index+2 with wrapping).

### Today screen flow

`app/(tabs)/index.tsx` orchestrates the main interaction loop:
1. Derives `mainChallenge`, `bonusChallenges[0]`, `bonusChallenges[1]` from daily seed
2. Tracks `mainDone`, `bonus0Done`, `bonus1Done` via `isCompleted(id)`
3. `allDone = mainDone && bonus0Done && bonus1Done`
4. On `allDone`, calls `markFullDay()` (idempotent) to record a gold perfect day
5. On `allDone`, shows `StreakGoalCompleteModal` if `streakGoalReached`
6. `CompletionModal` receives `isLast={completionIsLast}` — computed before state update in `handleComplete` by checking if the completed challenge is the third

### Streak goal system

User picks a streak duration goal (3/7/14/30 days) during onboarding and can change it in Profile. When `streakGoalReached` becomes true, the Today screen shows `StreakGoalCompleteModal` with two options:
- **Claim** — calls `claimStreakGoalReward()`: awards XP, auto-advances goal to next tier (or marks claimed at max tier 30)
- **Risk it** — calls `escalateStreakGoal()`: bumps goal to next tier without claiming, keeping streak active

### Components

- `ChallengeCard` — `hero` (full-width) or `compact` (200px) layout. When done, shows inline `✓ Done` badge replacing the pace chip (not absolute positioned — avoid the overlap).
- `ChallengeDetail` — bottom-sheet modal: description, pro tip, "Mark as Done" CTA. Calls `onComplete(challenge)` which the screen routes to `CompletionModal`.
- `CompletionModal` — celebration sheet with duck mascot, XP bar animation, milestone bonus badge. `isLast` prop switches button text to "Well done! See you tomorrow 🌙".
- `DuckMascot` — animated GIF duck with spring pop-in and speech bubble. Uses `expo-image` for GIF support on both platforms.
- `LevelUpModal` — full-screen particle/ring burst. Auto-closes after 4s. Triggered from `CompletionModal` when `didLevelUp`.
- `StreakChallengeCard` — shows streak progress as dots (≤7 days) or bar (>7 days). Gold border when goal reached.
- `StreakGoalCompleteModal` — claim/risk modal shown on Today screen when `streakGoalReached`.
- `DevTools` — debug panel (XP injection, reset, state dump). Triggered by long-press in Profile.

### Google OAuth

Config in `config/authConfig.ts`. Requires `GOOGLE_WEB_CLIENT_ID` (set) and `GOOGLE_ANDROID_CLIENT_ID` (empty — Android OAuth client not yet created). The `androidClientId` field must always be passed to `useAuthRequest` even if empty (use `GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID || 'not-configured'`) to prevent a crash on Android startup. Read the result of `googlePromptAsync()` directly (not via `useEffect` on the response object) to reliably handle dismiss/cancel cases and avoid stuck loading states.

### Design direction

Coral (`#FF6B45`) = primary actions. Teal (`#2DD4BF`) = discovery/new. Gold (`#FFC857`) = XP/streak/rewards. Never use `semantic.error` to indicate a missed habit — tone is encouraging, not shame-based.
