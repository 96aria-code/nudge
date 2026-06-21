import { useState, useMemo, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Animated, Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';

const SCREEN_W = Dimensions.get('window').width;
import { Typography } from '../../constants/Typography';
import { Spacing, Radius } from '../../constants/Spacing';
import { getDailySet, getSwapCandidate } from '../../constants/challenges';
import type { Challenge } from '../../constants/challenges';
import { ChallengeCard } from '../../components/ChallengeCard';
import { ChallengeDetail } from '../../components/ChallengeDetail';
import { CompletionModal } from '../../components/CompletionModal';
import { StreakChallengeCard } from '../../components/StreakChallengeCard';
import { StreakGoalCompleteModal } from '../../components/StreakGoalCompleteModal';
import { useApp, XP_PER_LEVEL_CONST } from '../../context/AppContext';
import type { ColorPalette } from '../../constants/Colors';

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function msUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

function formatCountdown(ms: number) {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function TodayScreen() {
  const {
    streak, xp, level, colors,
    completeChallenge, uncompleteChallenge, isCompleted,
    userName, userInterests, completedIds,
    swapUsedDate, swappedMainId, swapTodayChallenge,
    streakGoalReached, markFullDay,
  } = useApp();

  const [selected, setSelected]             = useState<Challenge | null>(null);
  const [completedChallenge, setCompleted]  = useState<Challenge | null>(null);
  const [completionIsLast, setCompletionIsLast] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [showGoalModal, setShowGoalModal]   = useState(false);
  const [countdown, setCountdown]           = useState(msUntilMidnight());

  // Swap card animation — old card sinks behind, new card springs in
  const cardScale  = useRef(new Animated.Value(1)).current;
  const cardOffset = useRef(new Animated.Value(0)).current;
  const swapping   = useRef(false);

  // Live countdown ticker — updates every second, resets on date change
  useEffect(() => {
    const tick = setInterval(() => setCountdown(msUntilMidnight()), 1000);
    return () => clearInterval(tick);
  }, []);

  // Show goal modal when streak goal is reached
  useEffect(() => {
    if (streakGoalReached) setShowGoalModal(true);
  }, [streakGoalReached]);

  const dateStr = todayStr();
  const swapAvailable = swapUsedDate !== dateStr;

  const { main: mainChallenge, bonus: bonusChallenges } = useMemo(() => {
    return getDailySet(
      dateStr,
      userInterests,
      swapUsedDate === dateStr ? swappedMainId : null,
    );
  }, [dateStr, userInterests, swapUsedDate, swappedMainId]);

  const mainDone   = isCompleted(mainChallenge.id);
  const bonus0Done = isCompleted(bonusChallenges[0].id);
  const bonus1Done = isCompleted(bonusChallenges[1].id);
  const allDone    = mainDone && bonus0Done && bonus1Done;

  // Record a perfect day when all 3 challenges are done
  useEffect(() => {
    if (allDone) markFullDay();
  }, [allDone]);

  function handleSwap() {
    if (!swapAvailable || swapping.current) return;
    swapping.current = true;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const candidate = getSwapCandidate(
      dateStr,
      userInterests,
      mainChallenge.id,
      [bonusChallenges[0].id, bonusChallenges[1].id],
      completedIds,
    );

    // Old card sinks down + shrinks (goes "behind the deck")
    Animated.parallel([
      Animated.timing(cardScale,  { toValue: 0.86, duration: 200, useNativeDriver: true }),
      Animated.timing(cardOffset, { toValue: 18,   duration: 200, useNativeDriver: true }),
    ]).start(() => {
      swapTodayChallenge(candidate.id);
      // New card starts above and springs into place
      cardScale.setValue(0.86);
      cardOffset.setValue(-24);
      Animated.parallel([
        Animated.spring(cardScale,  { toValue: 1, tension: 160, friction: 7, useNativeDriver: true }),
        Animated.spring(cardOffset, { toValue: 0, tension: 160, friction: 7, useNativeDriver: true }),
      ]).start(() => { swapping.current = false; });
    });
  }

  function handleComplete(challenge: Challenge) {
    completeChallenge(challenge.id, challenge.xp);
    // Check if this is the last of the 3 daily challenges
    const afterMain   = challenge.id === mainChallenge.id   ? true : mainDone;
    const afterBonus0 = challenge.id === bonusChallenges[0].id ? true : bonus0Done;
    const afterBonus1 = challenge.id === bonusChallenges[1].id ? true : bonus1Done;
    setCompletionIsLast(afterMain && afterBonus0 && afterBonus1);
    setSelected(null);
    setCompleted(challenge);
    setShowCompletion(true);
  }

  function handleUndo(challenge: Challenge) {
    uncompleteChallenge(challenge.id, challenge.xp);
    setSelected(null);
  }

  const hour = new Date().getHours();
  const timeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';

  const styles = useMemo(() => makeStyles(colors), [colors]);

  // Bonus card width: full width minus padding, with small peek of edge to hint swipeable
  const BONUS_CARD_W = SCREEN_W - Spacing.screenPadding * 2 - 20;

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Text style={styles.greetingLine}>Good {timeOfDay} 👋</Text>
            {userName ? <Text style={styles.greetingName} numberOfLines={1}>{userName}</Text> : null}
            <Text style={styles.sub}>
              {allDone ? 'You nailed today! 🎉' : 'Ready for today\'s nudge?'}
            </Text>
          </View>
          <View style={styles.streakBadge}>
            <Text style={styles.streakNum}>{streak}</Text>
            <Text style={styles.streakFlame}>🔥</Text>
          </View>
        </View>

        {/* XP bar */}
        <View style={styles.levelRow}>
          <View style={styles.levelChip}>
            <Text style={styles.levelTxt}>Level {level}</Text>
          </View>
          <View style={styles.xpBarTrack}>
            <View style={[styles.xpBarFill, { width: `${xp % XP_PER_LEVEL_CONST}%` }]} />
          </View>
          <Text style={styles.xpTxt}>{xp} XP</Text>
        </View>

        {/* ── All done state ── */}
        {allDone ? (
          <View style={styles.allDoneCard}>
            <Text style={styles.allDoneEmoji}>🌙</Text>
            <Text style={styles.allDoneTitle}>All done for today!</Text>
            <Text style={styles.allDoneSub}>
              You completed all 3 challenges. New nudges arrive in
            </Text>
            <View style={styles.countdownBox}>
              <Text style={styles.countdownNum}>{formatCountdown(countdown)}</Text>
            </View>
            <Text style={styles.allDoneSub}>Come back tomorrow to keep the streak going!</Text>
          </View>
        ) : (
          <>
            {/* ── Today's Nudge ── */}
            <View style={styles.sectionRow}>
              <Text style={styles.sectionLabel}>TODAY'S NUDGE</Text>
              <TouchableOpacity
                onPress={handleSwap}
                disabled={!swapAvailable || mainDone}
                style={[styles.swapBtn, (!swapAvailable || mainDone) && styles.swapBtnUsed]}
                activeOpacity={0.75}
              >
                <Text style={styles.swapTxt}>
                  {!swapAvailable ? '🔄 Swapped' : mainDone ? '✅ Done' : '🔄 Swap once'}
                </Text>
              </TouchableOpacity>
            </View>

            {!swapAvailable && !mainDone && (
              <Text style={styles.swapNote}>Swap used — new nudge tomorrow</Text>
            )}

            <Animated.View style={{ transform: [{ scale: cardScale }, { translateY: cardOffset }] }}>
              <ChallengeCard challenge={mainChallenge} onPress={setSelected} size="hero" />
            </Animated.View>

            {mainDone && (
              <View style={styles.mainDoneBanner}>
                <Text style={styles.mainDoneTxt}>✅ Today's nudge complete! Check out the bonus challenges below.</Text>
              </View>
            )}

            {/* ── Streak challenge ── */}
            <Text style={styles.sectionLabel}>YOUR STREAK CHALLENGE</Text>
            <StreakChallengeCard />

            {/* ── Bonus challenges ── */}
            <Text style={styles.sectionLabel}>MORE TO TRY TODAY</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={BONUS_CARD_W + Spacing.md}
              snapToAlignment="start"
              decelerationRate="fast"
              contentContainerStyle={styles.bonusScroll}
              style={styles.bonusScrollOuter}
            >
              {bonusChallenges.map(c => (
                <View key={c.id} style={[styles.bonusCardWrap, { width: BONUS_CARD_W }]}>
                  <ChallengeCard challenge={c} onPress={setSelected} size="compact" fill />
                </View>
              ))}
            </ScrollView>

            {/* Refresh hint */}
            <View style={styles.refreshHint}>
              <Text style={styles.refreshHintTxt}>🌙 New challenges in {formatCountdown(countdown)}</Text>
            </View>
          </>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      <ChallengeDetail
        challenge={selected}
        onClose={() => setSelected(null)}
        onComplete={handleComplete}
        onUndo={handleUndo}
      />

      <CompletionModal
        visible={showCompletion}
        challenge={completedChallenge}
        isLast={completionIsLast}
        onClose={() => setShowCompletion(false)}
      />

      <StreakGoalCompleteModal
        visible={showGoalModal}
        onClose={() => setShowGoalModal(false)}
      />
    </SafeAreaView>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    safe:    { flex: 1 },
    scroll:  { flex: 1 },
    content: { padding: Spacing.screenPadding, gap: Spacing.lg },

    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: Spacing.sm },
    greetingLine: { ...Typography.body, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
    greetingName: { fontFamily: 'Sora_800ExtraBold', fontSize: 28, color: c.text.primary, lineHeight: 34 },
    sub: { ...Typography.body, color: c.text.secondary, marginTop: 4 },
    streakBadge: {
      flexDirection: 'row', alignItems: 'center',
      backgroundColor: c.bg.surface1, paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.sm, borderRadius: Radius.pill,
      borderWidth: 1, borderColor: c.border.default, gap: 4, flexShrink: 0,
    },
    streakNum: { fontFamily: 'Sora_600SemiBold', fontSize: 18, color: c.accent.gold },
    streakFlame: { fontSize: 18 },

    levelRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
    levelChip: { backgroundColor: c.brand.coralTint, paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.pill },
    levelTxt: { ...Typography.bodySm, color: c.brand.coral, fontFamily: 'Inter_600SemiBold' },
    xpBarTrack: { flex: 1, height: 6, backgroundColor: c.bg.overlay, borderRadius: Radius.pill, overflow: 'hidden' },
    xpBarFill: { height: '100%', backgroundColor: c.brand.coral, borderRadius: Radius.pill },
    xpTxt: { ...Typography.bodySm, color: c.text.tertiary, minWidth: 50 },

    sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sectionLabel: { ...Typography.overline, color: c.text.secondary, textTransform: 'uppercase' },
    swapBtn: {
      paddingHorizontal: Spacing.md, paddingVertical: 5,
      borderRadius: Radius.pill, backgroundColor: c.bg.surface1,
      borderWidth: 1, borderColor: c.brand.coral + '88',
    },
    swapBtnUsed: { borderColor: c.border.default, opacity: 0.55 },
    swapTxt: { fontFamily: 'Inter_600SemiBold', fontSize: 12, color: c.brand.coral },
    swapNote: { ...Typography.bodySm, color: c.text.tertiary, marginTop: -Spacing.sm },

    mainDoneBanner: {
      backgroundColor: c.semantic.success + '18',
      borderRadius: Radius.card, padding: Spacing.md,
      borderWidth: 1, borderColor: c.semantic.success + '55',
      marginTop: -Spacing.sm,
    },
    mainDoneTxt: { ...Typography.bodySm, color: c.semantic.success, fontFamily: 'Inter_600SemiBold' },

    bonusScrollOuter: { marginHorizontal: -Spacing.screenPadding },
    bonusScroll: { paddingHorizontal: Spacing.screenPadding, gap: Spacing.md },
    bonusCardWrap: { },

    refreshHint: { alignItems: 'center', paddingVertical: Spacing.sm },
    refreshHintTxt: { ...Typography.bodySm, color: c.text.tertiary },

    allDoneCard: {
      backgroundColor: c.bg.surface1, borderRadius: Radius.card,
      borderWidth: 1, borderColor: c.border.default,
      padding: Spacing.xl, alignItems: 'center', gap: Spacing.md,
    },
    allDoneEmoji: { fontSize: 56 },
    allDoneTitle: { fontFamily: 'Sora_800ExtraBold', fontSize: 26, color: c.text.primary, textAlign: 'center' },
    allDoneSub: { ...Typography.body, color: c.text.secondary, textAlign: 'center' },
    countdownBox: {
      backgroundColor: c.bg.overlay, borderRadius: Radius.card,
      paddingHorizontal: Spacing.xl, paddingVertical: Spacing.md,
      borderWidth: 1, borderColor: c.border.default,
    },
    countdownNum: { fontFamily: 'Sora_800ExtraBold', fontSize: 32, color: c.accent.gold, letterSpacing: 2 },
  });
}
