import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DarkColors, LightColors, type ColorPalette } from '../constants/Colors';
import type { Category } from '../constants/challenges';

const STORAGE_KEY = 'nudgego_v2';
export const XP_PER_LEVEL_CONST = 100;

export const STREAK_GOAL_DURATIONS = [3, 7, 14, 30] as const;
export type StreakGoal = 3 | 7 | 14 | 30;
export const STREAK_GOAL_XP: Record<StreakGoal, number> = { 3: 50, 7: 150, 14: 350, 30: 800 };
export const NEXT_STREAK_GOAL: Record<StreakGoal, StreakGoal | null> = { 3: 7, 7: 14, 14: 30, 30: null };

// Legacy — kept so existing code that imports these still compiles
const MILESTONES = [3, 7, 14, 30];
const MILESTONE_XP: Record<number, number> = { 3: 50, 7: 150, 14: 300, 30: 1000 };

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}
function yesterdayStr() {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export function getActiveMilestone(streak: number, claimedMilestones: number[]): number {
  return MILESTONES.find(m => !claimedMilestones.includes(m)) ?? 30;
}

export const MILESTONE_XP_MAP = MILESTONE_XP;

export type AuthProvider = 'google' | 'apple' | 'manual' | null;

interface PersistedState {
  // Progress
  completedIds: string[];
  xp: number;
  streak: number;
  lastCompletedDate: string | null;
  completionDates: string[];
  claimedMilestones: number[];
  // User profile
  userName: string;
  userEmail: string;
  authProvider: AuthProvider;
  userInterests: Category[];    // empty = all
  profilePhoto: string | null;
  avatarEmoji: string;
  onboardingComplete: boolean;
  // Days where all 3 daily challenges were completed
  fullCompletionDates: string[];
  // Daily challenge swap (one per day)
  swapUsedDate: string | null;
  swappedMainId: string | null;
  // Notifications
  notificationsEnabled: boolean;
  notificationHour: number;
  notificationMinute: number;
  // Appearance
  theme: 'system' | 'dark' | 'light';
  // Streak goal challenge
  streakGoal: StreakGoal;
  streakGoalClaimed: boolean;
}

interface AppState extends PersistedState {
  level: number;
  lastGainedXp: number;
  pendingMilestone: number | null;
  loaded: boolean;
  completeChallenge: (id: string, reward: number) => void;
  uncompleteChallenge: (id: string, baseXp: number) => void;
  isCompleted: (id: string) => boolean;
  clearPendingMilestone: () => void;
  setNotificationsEnabled: (enabled: boolean) => void;
  setNotificationTime: (hour: number, minute: number) => void;
  completeOnboarding: (name: string, interests: Category[], provider?: AuthProvider, email?: string, goal?: StreakGoal) => void;
  updateProfile: (name: string, interests: Category[]) => void;
  setProfilePhoto: (uri: string | null) => void;
  setAvatarEmoji: (emoji: string) => void;
  addXp: (amount: number) => void;
  resetOnboarding: () => void;
  resetAll: () => void;
  swapTodayChallenge: (newId: string) => void;
  markFullDay: () => void;
  resetCompletedChallenges: () => void;
  setTheme: (theme: 'system' | 'dark' | 'light') => void;
  setStreakGoal: (goal: StreakGoal) => void;
  claimStreakGoalReward: () => void;
  escalateStreakGoal: () => void;
  streakGoalReached: boolean;
  colors: ColorPalette;
}

const DEFAULT: PersistedState = {
  completedIds: [],
  xp: 0,
  streak: 0,
  lastCompletedDate: null,
  completionDates: [],
  fullCompletionDates: [],
  claimedMilestones: [],
  userName: '',
  userEmail: '',
  authProvider: null,
  userInterests: [],
  profilePhoto: null,
  avatarEmoji: '',
  onboardingComplete: false,
  swapUsedDate: null,
  swappedMainId: null,
  notificationsEnabled: false,
  notificationHour: 20,
  notificationMinute: 0,
  theme: 'dark',
  streakGoal: 3,
  streakGoalClaimed: false,
};

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<PersistedState>(DEFAULT);
  const [lastGainedXp, setLastGainedXp] = useState(0);
  const [pendingMilestone, setPendingMilestone] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);
  const systemScheme = useColorScheme();

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then(raw => {
      if (raw) {
        try {
          const parsed: PersistedState = JSON.parse(raw);
          const today = todayStr();
          const yesterday = yesterdayStr();
          const streakValid =
            parsed.lastCompletedDate === today ||
            parsed.lastCompletedDate === yesterday;
          setS({ ...DEFAULT, ...parsed, streak: streakValid ? parsed.streak : 0 });
        } catch {
          // corrupt – use defaults
        }
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  }, [s, loaded]);

  const level = Math.floor(s.xp / XP_PER_LEVEL_CONST) + 1;
  const streakGoalReached = s.streak >= s.streakGoal && !s.streakGoalClaimed;
  const effectiveScheme = s.theme === 'system' ? (systemScheme ?? 'dark') : s.theme;
  const colors: ColorPalette = effectiveScheme === 'light' ? LightColors : DarkColors;

  const completeChallenge = useCallback((id: string, reward: number) => {
    if (s.completedIds.includes(id)) return;

    const today = todayStr();
    const yesterday = yesterdayStr();
    const isNewDay = s.lastCompletedDate !== today;
    const streakContinued =
      s.lastCompletedDate === yesterday || s.lastCompletedDate === today;

    const newStreak = isNewDay
      ? streakContinued ? s.streak + 1 : 1
      : s.streak;

    const hitMilestone =
      MILESTONES.find(m => newStreak === m && !s.claimedMilestones.includes(m)) ?? null;

    const bonusXp = hitMilestone ? MILESTONE_XP[hitMilestone] : 0;
    const totalEarned = reward + bonusXp;

    setS({
      ...s,
      completedIds: [...s.completedIds, id],
      xp: s.xp + totalEarned,
      streak: newStreak,
      lastCompletedDate: today,
      completionDates: isNewDay ? [...s.completionDates, today] : s.completionDates,
      claimedMilestones: hitMilestone
        ? [...s.claimedMilestones, hitMilestone]
        : s.claimedMilestones,
    });

    setLastGainedXp(totalEarned);
    if (hitMilestone) setPendingMilestone(hitMilestone);
  }, [s]);

  const uncompleteChallenge = useCallback((id: string, baseXp: number) => {
    setS(prev => {
      if (!prev.completedIds.includes(id)) return prev;
      return {
        ...prev,
        completedIds: prev.completedIds.filter(cid => cid !== id),
        xp: Math.max(0, prev.xp - baseXp),
      };
    });
  }, []);

  const isCompleted = useCallback(
    (id: string) => s.completedIds.includes(id),
    [s.completedIds]
  );

  const clearPendingMilestone = useCallback(() => setPendingMilestone(null), []);

  const setNotificationsEnabled = useCallback((enabled: boolean) => {
    setS(prev => ({ ...prev, notificationsEnabled: enabled }));
  }, []);

  const setNotificationTime = useCallback((hour: number, minute: number) => {
    setS(prev => ({ ...prev, notificationHour: hour, notificationMinute: minute }));
  }, []);

  const completeOnboarding = useCallback((
    name: string,
    interests: Category[],
    provider: AuthProvider = null,
    email = '',
    goal: StreakGoal = 3,
  ) => {
    setS(prev => ({
      ...prev,
      userName: name.trim(),
      userEmail: email,
      authProvider: provider,
      userInterests: interests,
      onboardingComplete: true,
      streakGoal: goal,
      streakGoalClaimed: false,
    }));
  }, []);

  const updateProfile = useCallback((name: string, interests: Category[]) => {
    setS(prev => ({ ...prev, userName: name.trim(), userInterests: interests }));
  }, []);

  const setProfilePhoto = useCallback((uri: string | null) => {
    setS(prev => ({ ...prev, profilePhoto: uri }));
  }, []);

  const setAvatarEmoji = useCallback((emoji: string) => {
    setS(prev => ({ ...prev, avatarEmoji: emoji, profilePhoto: null }));
  }, []);

  const addXp = useCallback((amount: number) => {
    setS(prev => ({ ...prev, xp: prev.xp + amount }));
    setLastGainedXp(amount);
  }, []);

  const resetOnboarding = useCallback(() => {
    setS(prev => ({ ...prev, onboardingComplete: false }));
  }, []);

  const resetAll = useCallback(() => {
    setS(DEFAULT);
    setLastGainedXp(0);
    setPendingMilestone(null);
  }, []);

  const markFullDay = useCallback(() => {
    const today = todayStr();
    setS(prev => {
      if (prev.fullCompletionDates.includes(today)) return prev;
      return { ...prev, fullCompletionDates: [...prev.fullCompletionDates, today] };
    });
  }, []);

  const swapTodayChallenge = useCallback((newId: string) => {
    setS(prev => ({
      ...prev,
      swapUsedDate: todayStr(),
      swappedMainId: newId,
    }));
  }, []);

  const setTheme = useCallback((theme: 'system' | 'dark' | 'light') => {
    setS(prev => ({ ...prev, theme }));
  }, []);

  const setStreakGoal = useCallback((goal: StreakGoal) => {
    setS(prev => ({ ...prev, streakGoal: goal, streakGoalClaimed: false }));
  }, []);

  const claimStreakGoalReward = useCallback(() => {
    setS(prev => {
      const reward = STREAK_GOAL_XP[prev.streakGoal];
      const next = NEXT_STREAK_GOAL[prev.streakGoal];
      return {
        ...prev,
        xp: prev.xp + reward,
        streakGoalClaimed: next === null, // max tier: mark claimed so modal doesn't re-trigger
        streakGoal: next ?? prev.streakGoal,
      };
    });
  }, []);

  const escalateStreakGoal = useCallback(() => {
    setS(prev => {
      const next = NEXT_STREAK_GOAL[prev.streakGoal];
      if (!next) return prev;
      return { ...prev, streakGoal: next, streakGoalClaimed: false };
    });
  }, []);

  const resetCompletedChallenges = useCallback(() => {
    setS(prev => ({
      ...prev,
      completedIds: [],
      xp: 0,
      streak: 0,
      lastCompletedDate: null,
      completionDates: [],
      fullCompletionDates: [],
      claimedMilestones: [],
      swapUsedDate: null,
      swappedMainId: null,
      streakGoalClaimed: false,
    }));
    setLastGainedXp(0);
    setPendingMilestone(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        ...s,
        level,
        lastGainedXp,
        pendingMilestone,
        loaded,
        completeChallenge,
        uncompleteChallenge,
        isCompleted,
        clearPendingMilestone,
        setNotificationsEnabled,
        setNotificationTime,
        completeOnboarding,
        updateProfile,
        setProfilePhoto,
        setAvatarEmoji,
        addXp,
        resetOnboarding,
        resetAll,
        swapTodayChallenge,
        markFullDay,
        resetCompletedChallenges,
        setTheme,
        setStreakGoal,
        claimStreakGoalReward,
        escalateStreakGoal,
        streakGoalReached,
        colors,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
