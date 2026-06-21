# NudgeGo

A React Native app that nudges you toward small, daily challenges — one at a time. Built with Expo SDK 54.

## What it does

Each day you get three challenges: one main and two bonus. Complete them, earn XP, build your streak. No guilt, no shame — just small nudges that add up.

- **Daily challenges** — picked deterministically by day, across 6 categories (Social, Creative, Physical, Mindfulness, Learning, Adventure)
- **XP & levels** — 100 XP per level, milestone bonuses at streak 3/7/14/30
- **Streak goal challenge** — pick a 3/7/14/30-day streak target during onboarding; claim the reward or risk it for a bigger one at the next tier
- **Monthly heatmap** — see your consistency; gold cells for days where you completed all 3 challenges
- **Light & dark mode** — system-aware, overridable in Profile
- **Google + Apple sign-in** — or skip and go manual

## Stack

- Expo SDK 54 / Expo Router v6
- React Native 0.81.5 / React 19.1.0
- TypeScript
- AsyncStorage (persistence key: `nudgego_v2`)
- `expo-auth-session` for OAuth
- `expo-image` for animated GIF (duck mascot)
- `expo-haptics` + `expo-av` for feedback

## Getting started

```bash
cd nudgego
npm install
npx expo start
```

Scan the QR code with **Expo Go** on your device (iOS or Android).

> **Note:** Do not use `npm install` for Expo/RN packages — use `npx expo install <package>` to get SDK-compatible versions.

## Google Sign-In setup (optional)

1. Create a project at [console.cloud.google.com](https://console.cloud.google.com)
2. Set up an OAuth consent screen (External)
3. Create a **Web** OAuth client — add `https://auth.expo.io/@<your-expo-username>/nudgego` as an authorized redirect URI
4. Create an **Android** OAuth client — package name `com.nudgego`, SHA-1 from `eas credentials` or your debug keystore
5. Paste both IDs into `config/authConfig.ts`

Apple Sign-In works out of the box in Expo Go on a real iOS device.

## Project structure

```
nudgego/
  app/                  # Expo Router screens
    (tabs)/             # Tab layout (Today / Progress / Leaderboard / Profile)
    onboarding.tsx      # Multi-step onboarding flow
  components/           # Shared UI components
  constants/            # Design tokens (Colors, Typography, Spacing) + challenge data
  context/              # AppContext — single state store, persisted to AsyncStorage
  config/               # OAuth client IDs
  utils/                # Sound, helpers
  assets/               # Fonts, images, sounds
```

## Design tokens

All styling uses three token files — no hard-coded values:

| File | Exports |
|---|---|
| `constants/Colors.ts` | `DarkColors`, `LightColors`, `ColorPalette` type |
| `constants/Typography.ts` | `Typography.h1`, `.body`, `.button`, etc. |
| `constants/Spacing.ts` | `Spacing.*` (4px scale), `Radius.*` |

Components get the active palette via `useApp().colors` and rebuild styles with `useMemo(() => makeStyles(colors), [colors])`.
