import { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Animated,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import * as Google from 'expo-auth-session/providers/google';
import * as WebBrowser from 'expo-web-browser';
import * as AppleAuthentication from 'expo-apple-authentication';
import { Colors } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import { useApp, STREAK_GOAL_DURATIONS, STREAK_GOAL_XP, type StreakGoal } from '../context/AppContext';
import type { Category } from '../constants/challenges';
import { GOOGLE_WEB_CLIENT_ID, GOOGLE_ANDROID_CLIENT_ID } from '../config/authConfig';

// Required by expo-auth-session to complete the auth flow when the browser redirects back
WebBrowser.maybeCompleteAuthSession();

// Alert.alert() is a no-op on web — use this wrapper everywhere instead
function xAlert(title: string, message?: string) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
}

const { width } = Dimensions.get('window');

const GOAL_CARD_W = width - 80;   // shows ~40px of next card on right
const GOAL_GAP    = 16;
const GOAL_PAD    = 40;           // (width - GOAL_CARD_W) / 2

const GOAL_DATA: { days: StreakGoal; emoji: string; name: string; desc: string; recommended?: boolean }[] = [
  { days: 3,  emoji: '🎯', name: '3-Day Kickstart',  desc: 'Perfect start. Build the habit, earn 50 XP.' },
  { days: 7,  emoji: '⚡', name: 'One Week Wonder',  desc: 'A full week of showing up.', recommended: true },
  { days: 14, emoji: '💎', name: 'Two Week Titan',   desc: 'Fourteen days. No excuses. 350 XP.' },
  { days: 30, emoji: '🏆', name: '30-Day Legend',    desc: 'A full month. Legendary. 800 XP.' },
];

const INTERESTS: { cat: Category; emoji: string; label: string }[] = [
  { cat: 'Social',      emoji: '💬', label: 'Social' },
  { cat: 'Creative',    emoji: '🎨', label: 'Creative' },
  { cat: 'Physical',    emoji: '⚡', label: 'Physical' },
  { cat: 'Mindfulness', emoji: '🌿', label: 'Mindfulness' },
  { cat: 'Learning',    emoji: '🎓', label: 'Learning' },
  { cat: 'Adventure',   emoji: '🗺️', label: 'Adventure' },
];

const TOTAL_STEPS = 4;

export default function Onboarding() {
  const router = useRouter();
  const { completeOnboarding } = useApp();
  const progress = useRef(new Animated.Value(1 / TOTAL_STEPS)).current;

  const [step, setStep] = useState(1);
  const [name, setName] = useState('');
  const [selected, setSelected] = useState<Set<Category>>(new Set());
  const [allSelected, setAllSelected] = useState(false);
  const [username, setUsername] = useState('');
  const [showUsernameInput, setShowUsernameInput] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [appleAvailable, setAppleAvailable] = useState(false);
  const [streakGoalOnboard, setStreakGoalOnboard] = useState<StreakGoal>(7);
  const goalScrollRef = useRef<ScrollView>(null);

  // Google OAuth hook — must be at component top level
  const [googleRequest, googleResponse, googlePromptAsync] = Google.useAuthRequest({
    webClientId:     GOOGLE_WEB_CLIENT_ID     || 'not-configured',
    androidClientId: GOOGLE_ANDROID_CLIENT_ID || GOOGLE_WEB_CLIENT_ID || 'not-configured',
    scopes: ['profile', 'email'],
  });

  // Check Apple availability on mount
  useEffect(() => {
    if (Platform.OS === 'ios') {
      AppleAuthentication.isAvailableAsync().then(setAppleAvailable);
    }
  }, []);

  // No longer needed — result is handled inline in handleGoogleSignIn
  // Kept empty to satisfy the hook; googleResponse still available if needed
  useEffect(() => {}, [googleResponse]);

  async function fetchGoogleUser(accessToken: string) {
    try {
      const res = await fetch('https://www.googleapis.com/userinfo/v2/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) throw new Error('Could not fetch profile');
      const user: { name?: string; given_name?: string; email?: string } = await res.json();
      const googleName = user.name || user.given_name || name || 'Explorer';
      const interests: Category[] = allSelected ? [] : Array.from(selected);
      completeOnboarding(googleName, interests, 'google', user.email ?? '', streakGoalOnboard);
      router.replace('/(tabs)');
    } catch {
      setAuthLoading(false);
      setAuthError('Could not load your Google profile. Please try again.');
    }
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    setAuthLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    try {
      const result = await googlePromptAsync();

      if (result.type === 'success') {
        const token = result.authentication?.accessToken;
        if (token) {
          await fetchGoogleUser(token);   // fetchGoogleUser clears loading on error
        } else {
          setAuthLoading(false);
          setAuthError('Google returned no token. Please try again.');
        }
      } else if (result.type === 'error') {
        setAuthLoading(false);
        const desc = (result as any).error?.description ?? '';
        if (desc.includes('invalid_request') || desc.includes('redirect_uri')) {
          setAuthError('Google sign-in isn\'t configured yet. Use "Create username" or "Skip" to continue.');
        } else {
          setAuthError('Google sign-in failed. Please try again or choose another option.');
        }
      } else {
        // 'dismiss', 'cancel', 'locked' — user closed the browser
        setAuthLoading(false);
      }
    } catch {
      setAuthLoading(false);
      setAuthError('Could not open Google Sign In. Please try again.');
    }
  }

  async function handleAppleSignIn() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAuthLoading(true);
    try {
      const credential = await AppleAuthentication.signInAsync({
        requestedScopes: [
          AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
          AppleAuthentication.AppleAuthenticationScope.EMAIL,
        ],
      });
      const first = credential.fullName?.givenName ?? '';
      const last  = credential.fullName?.familyName ?? '';
      const appleName = [first, last].filter(Boolean).join(' ') || name || 'Explorer';
      const appleEmail = credential.email ?? '';
      const interests: Category[] = allSelected ? [] : Array.from(selected);
      completeOnboarding(appleName, interests, 'apple', appleEmail, streakGoalOnboard);
      router.replace('/(tabs)');
    } catch (e: any) {
      setAuthLoading(false);
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        setAuthError('Apple Sign In failed. Please try again.');
      }
    }
  }

  // Scroll goal carousel to default index (7 days = index 1) when step 3 appears
  useEffect(() => {
    if (step === 3) {
      const idx = GOAL_DATA.findIndex(g => g.days === streakGoalOnboard);
      if (idx > 0) {
        setTimeout(() => {
          goalScrollRef.current?.scrollTo({ x: idx * (GOAL_CARD_W + GOAL_GAP), animated: true });
        }, 150);
      }
    }
  }, [step]);

  function animateProgress(toStep: number) {
    Animated.timing(progress, {
      toValue: toStep / TOTAL_STEPS,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }

  function goNext() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const next = step + 1;
    setStep(next);
    animateProgress(next);
  }

  function toggleInterest(cat: Category) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAllSelected(false);
    setSelected(prev => {
      const copy = new Set(prev);
      copy.has(cat) ? copy.delete(cat) : copy.add(cat);
      return copy;
    });
  }

  function selectAll() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAllSelected(true);
    setSelected(new Set());
  }

  function finishManual() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    const finalName = (username || name).trim() || 'Explorer';
    const interests: Category[] = allSelected ? [] : Array.from(selected);
    completeOnboarding(finalName, interests, 'manual', '', streakGoalOnboard);
    router.replace('/(tabs)');
  }

  function skipAuth() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const interests: Category[] = allSelected ? [] : Array.from(selected);
    completeOnboarding(name.trim() || 'Explorer', interests, null, '', streakGoalOnboard);
    router.replace('/(tabs)');
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Progress bar */}
        <View style={styles.progressTrack}>
          <Animated.View
            style={[
              styles.progressFill,
              {
                width: progress.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* ── Step 1: Name ── */}
          {step === 1 && (
            <View style={styles.stepWrap}>
              <Text style={styles.bigEmoji}>🔥</Text>
              <Text style={styles.display}>Welcome to NudgeGo</Text>
              <Text style={styles.sub}>
                Small challenges. Big changes. Let's get you started.
              </Text>

              <Text style={styles.label}>What's your name?</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your name..."
                placeholderTextColor={Colors.text.tertiary}
                value={name}
                onChangeText={setName}
                autoFocus
                returnKeyType="next"
                onSubmitEditing={() => name.trim() && goNext()}
              />

              <TouchableOpacity
                style={[styles.btn, !name.trim() && styles.btnDisabled]}
                onPress={() => name.trim() && goNext()}
                activeOpacity={0.85}
              >
                <Text style={styles.btnTxt}>Continue →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 2: Interests ── */}
          {step === 2 && (
            <View style={styles.stepWrap}>
              <Text style={styles.bigEmoji}>🎯</Text>
              <Text style={styles.display}>
                Hey {name.trim() || 'there'}!
              </Text>
              <Text style={styles.sub}>
                What kind of challenges get you going? Pick everything that applies.
              </Text>

              <View style={styles.interestGrid}>
                {INTERESTS.map(({ cat, emoji, label }) => {
                  const active = selected.has(cat);
                  return (
                    <TouchableOpacity
                      key={cat}
                      style={[styles.interestChip, active && styles.interestChipActive]}
                      onPress={() => toggleInterest(cat)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.interestEmoji}>{emoji}</Text>
                      <Text style={[styles.interestLabel, active && styles.interestLabelActive]}>
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}

                <TouchableOpacity
                  style={[styles.interestChipWide, allSelected && styles.interestChipActive]}
                  onPress={selectAll}
                  activeOpacity={0.8}
                >
                  <Text style={styles.interestEmoji}>✦</Text>
                  <Text style={[styles.interestLabel, allSelected && styles.interestLabelActive]}>
                    Everything!
                  </Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                style={[styles.btn, (selected.size === 0 && !allSelected) && styles.btnDisabled]}
                onPress={() => (selected.size > 0 || allSelected) && goNext()}
                activeOpacity={0.85}
              >
                <Text style={styles.btnTxt}>Continue →</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 3: Streak Goal Selector ── */}
          {step === 3 && (
            <View style={styles.stepWrap}>
              <Text style={styles.bigEmoji}>🔥</Text>
              <Text style={styles.display}>Set your streak goal</Text>
              <Text style={styles.sub}>
                How long can you keep going? Pick a target — bigger challenges earn bigger rewards.
              </Text>

              {/* Slide selector */}
              <View style={styles.goalSliderWrap}>
                <ScrollView
                  ref={goalScrollRef}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  snapToInterval={GOAL_CARD_W + GOAL_GAP}
                  snapToAlignment="start"
                  decelerationRate="fast"
                  contentContainerStyle={styles.goalScroll}
                  onScroll={e => {
                    const idx = Math.round(e.nativeEvent.contentOffset.x / (GOAL_CARD_W + GOAL_GAP));
                    const clamped = Math.max(0, Math.min(GOAL_DATA.length - 1, idx));
                    setStreakGoalOnboard(GOAL_DATA[clamped].days);
                  }}
                  scrollEventThrottle={16}
                >
                  {GOAL_DATA.map(g => {
                    const active = streakGoalOnboard === g.days;
                    return (
                      <TouchableOpacity
                        key={g.days}
                        style={[styles.goalCard, active && styles.goalCardActive, { width: GOAL_CARD_W }]}
                        onPress={() => {
                          setStreakGoalOnboard(g.days);
                          const idx = GOAL_DATA.findIndex(d => d.days === g.days);
                          goalScrollRef.current?.scrollTo({ x: idx * (GOAL_CARD_W + GOAL_GAP), animated: true });
                          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                        }}
                        activeOpacity={0.85}
                      >
                        {g.recommended && (
                          <View style={styles.recBadge}>
                            <Text style={styles.recTxt}>RECOMMENDED</Text>
                          </View>
                        )}
                        <Text style={styles.goalEmoji}>{g.emoji}</Text>
                        <Text style={[styles.goalDays, active && styles.goalDaysActive]}>{g.days} days</Text>
                        <Text style={[styles.goalXp, active && styles.goalXpActive]}>
                          +{STREAK_GOAL_XP[g.days]} XP reward
                        </Text>
                        <Text style={styles.goalDesc}>{g.desc}</Text>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>

              {/* Dot indicators */}
              <View style={styles.goalDots}>
                {GOAL_DATA.map(g => (
                  <View key={g.days} style={[styles.goalDot, streakGoalOnboard === g.days && styles.goalDotActive]} />
                ))}
              </View>

              <TouchableOpacity style={styles.btn} onPress={goNext} activeOpacity={0.85}>
                <Text style={styles.btnTxt}>Start {streakGoalOnboard}-day challenge 🔥</Text>
              </TouchableOpacity>
            </View>
          )}

          {/* ── Step 4: Login ── */}
          {step === 4 && (
            <View style={styles.stepWrap}>
              <Text style={styles.bigEmoji}>💾</Text>
              <Text style={styles.display}>Save your progress</Text>
              <Text style={styles.sub}>
                Sign in to back up your XP, streak, and badges — or skip for now and continue locally.
              </Text>

              {authLoading ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="large" color={Colors.brand.coral} />
                  <Text style={styles.loadingTxt}>Signing you in…</Text>
                  <TouchableOpacity onPress={() => { setAuthLoading(false); setAuthError(null); }} style={styles.skipBtn}>
                    <Text style={styles.skipTxt}>Cancel</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <>
                  {/* Inline error banner */}
                  {authError && (
                    <View style={styles.errorBox}>
                      <Text style={styles.errorIcon}>⚠️</Text>
                      <Text style={styles.errorTxt}>{authError}</Text>
                      <TouchableOpacity onPress={() => setAuthError(null)} style={styles.errorDismiss}>
                        <Text style={styles.errorDismissTxt}>✕</Text>
                      </TouchableOpacity>
                    </View>
                  )}

                  {/* Google — first choice */}
                  <TouchableOpacity
                    style={[styles.loginBtn, styles.loginGoogle]}
                    activeOpacity={0.85}
                    onPress={handleGoogleSignIn}
                  >
                    <Text style={styles.loginGoogleIcon}>G</Text>
                    <Text style={styles.loginGoogleTxt}>Continue with Google</Text>
                  </TouchableOpacity>

                  {/* Apple — second choice, iOS only */}
                  {appleAvailable && (
                    <TouchableOpacity
                      style={[styles.loginBtn, styles.loginApple]}
                      activeOpacity={0.85}
                      onPress={handleAppleSignIn}
                    >
                      <Text style={styles.loginAppleIcon}></Text>
                      <Text style={styles.loginAppleTxt}>Continue with Apple</Text>
                    </TouchableOpacity>
                  )}

                  {/* Manual username */}
                  {showUsernameInput ? (
                    <View style={styles.usernameWrap}>
                      <TextInput
                        style={styles.input}
                        placeholder="Choose a username..."
                        placeholderTextColor={Colors.text.tertiary}
                        value={username}
                        onChangeText={setUsername}
                        autoFocus
                        returnKeyType="done"
                        onSubmitEditing={() => username.trim() && finishManual()}
                      />
                      <TouchableOpacity
                        style={[styles.btn, !username.trim() && styles.btnDisabled]}
                        onPress={() => username.trim() && finishManual()}
                        activeOpacity={0.85}
                      >
                        <Text style={styles.btnTxt}>Create account</Text>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <TouchableOpacity
                      style={[styles.loginBtn, styles.loginManual]}
                      activeOpacity={0.85}
                      onPress={() => setShowUsernameInput(true)}
                    >
                      <Text style={styles.loginManualTxt}>👤  Create username</Text>
                    </TouchableOpacity>
                  )}

                  <TouchableOpacity onPress={skipAuth} style={styles.skipBtn}>
                    <Text style={styles.skipTxt}>Skip for now →</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg.canvas },
  progressTrack: {
    height: 3,
    backgroundColor: Colors.bg.overlay,
    marginHorizontal: Spacing.screenPadding,
    marginTop: Spacing.md,
    borderRadius: Radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.brand.coral,
    borderRadius: Radius.pill,
  },
  content: { padding: Spacing.screenPadding, paddingTop: Spacing.xxl, gap: Spacing.lg, flexGrow: 1 },
  stepWrap: { gap: Spacing.lg, flex: 1 },
  bigEmoji: { fontSize: 56, textAlign: 'center' },
  display: { ...Typography.display, color: Colors.text.primary, textAlign: 'center' },
  sub: { ...Typography.bodyLg, color: Colors.text.secondary, textAlign: 'center', lineHeight: 26 },
  gold: { color: Colors.accent.gold, fontFamily: 'Inter_600SemiBold' },
  label: { ...Typography.overline, color: Colors.text.secondary, textTransform: 'uppercase', letterSpacing: 1.2 },
  input: {
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.lg,
    ...Typography.bodyLg,
    color: Colors.text.primary,
  },
  btn: {
    backgroundColor: Colors.brand.coral,
    borderRadius: Radius.button,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  btnDisabled: { opacity: 0.4 },
  btnTxt: { ...Typography.button, color: Colors.text.onAccent },
  skipBtn: { alignItems: 'center', paddingVertical: Spacing.md },
  skipTxt: { ...Typography.body, color: Colors.text.tertiary },

  // Interests
  interestGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.md,
    justifyContent: 'center',
  },
  interestChip: {
    width: (width - Spacing.screenPadding * 2 - Spacing.md * 2) / 3,
    aspectRatio: 1.1,
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.border.default,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  interestChipWide: {
    width: '100%',
    paddingVertical: Spacing.lg,
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 1.5,
    borderColor: Colors.border.default,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
  },
  interestChipActive: {
    backgroundColor: Colors.brand.coralTint,
    borderColor: Colors.brand.coral,
  },
  interestEmoji: { fontSize: 26 },
  interestLabel: { ...Typography.bodySm, color: Colors.text.secondary, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
  interestLabelActive: { color: Colors.brand.coral },

  // Goal slide selector
  goalSliderWrap: { marginHorizontal: -Spacing.screenPadding, overflow: 'hidden' },
  goalScroll: { paddingHorizontal: GOAL_PAD, gap: GOAL_GAP },
  goalCard: {
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 2,
    borderColor: Colors.border.default,
    padding: Spacing.xl,
    gap: Spacing.sm,
    alignItems: 'center',
    minHeight: 180,
    justifyContent: 'center',
  },
  goalCardActive: {
    borderColor: Colors.brand.coral,
    backgroundColor: Colors.brand.coralTint,
  },
  goalEmoji: { fontSize: 40 },
  goalDays: {
    fontFamily: 'Sora_800ExtraBold',
    fontSize: 26,
    color: Colors.text.primary,
  },
  goalDaysActive: { color: Colors.brand.coral },
  goalXp: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    color: Colors.accent.gold,
  },
  goalXpActive: { color: Colors.accent.gold },
  goalDesc: { ...Typography.bodySm, color: Colors.text.secondary, textAlign: 'center' },
  recBadge: {
    backgroundColor: Colors.accent.gold + '33',
    borderRadius: Radius.pill,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 2,
  },
  recTxt: {
    fontSize: 9,
    fontFamily: 'Inter_600SemiBold',
    color: Colors.accent.gold,
    letterSpacing: 0.8,
  },
  goalDots: { flexDirection: 'row', gap: Spacing.sm, justifyContent: 'center' },
  goalDot: {
    width: 8, height: 8, borderRadius: 4,
    backgroundColor: Colors.bg.overlay,
  },
  goalDotActive: { backgroundColor: Colors.brand.coral, width: 20 },

  // Auth loading state
  loadingBox: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.lg,
    paddingVertical: Spacing.xxl,
  },
  loadingTxt: { ...Typography.body, color: Colors.text.secondary },

  // Inline error banner
  errorBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#2D0A0A',
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: '#FB7185',
    padding: Spacing.md,
    gap: Spacing.sm,
  },
  errorIcon: { fontSize: 16, marginTop: 1 },
  errorTxt: { flex: 1, ...Typography.bodySm, color: '#FB7185', lineHeight: 20 },
  errorDismiss: { padding: 2 },
  errorDismissTxt: { color: '#FB7185', fontSize: 14, fontFamily: 'Inter_600SemiBold' },

  // Login buttons
  loginBtn: {
    height: 54,
    borderRadius: Radius.button,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
    borderWidth: 1.5,
  },

  // Google — first
  loginGoogle: {
    backgroundColor: Colors.bg.surface1,
    borderColor: Colors.border.default,
  },
  loginGoogleIcon: {
    fontFamily: 'Sora_800ExtraBold',
    fontSize: 18,
    color: '#4285F4',
  },
  loginGoogleTxt: { ...Typography.button, color: Colors.text.primary, fontSize: 15 },

  // Apple — second
  loginApple: {
    backgroundColor: Colors.text.primary,
    borderColor: Colors.text.primary,
  },
  loginAppleIcon: { fontSize: 20, color: Colors.bg.canvas },
  loginAppleTxt: { ...Typography.button, color: Colors.bg.canvas, fontSize: 15 },

  // Manual
  loginManual: {
    backgroundColor: Colors.bg.surface1,
    borderColor: Colors.border.default,
  },
  loginManualTxt: { ...Typography.button, color: Colors.text.secondary, fontSize: 15 },
  usernameWrap: { gap: Spacing.md },
});
