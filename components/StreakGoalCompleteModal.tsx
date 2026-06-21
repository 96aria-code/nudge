import { useRef, useEffect, useMemo } from 'react';
import { View, Text, Modal, Animated, TouchableOpacity, StyleSheet } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import type { ColorPalette } from '../constants/Colors';
import { useApp, STREAK_GOAL_XP, NEXT_STREAK_GOAL, type StreakGoal } from '../context/AppContext';

const GOAL_META: Record<StreakGoal, { name: string; emoji: string }> = {
  3:  { name: '3-Day Kickstart',  emoji: '🎯' },
  7:  { name: 'One Week Wonder',  emoji: '⚡' },
  14: { name: 'Two Week Titan',   emoji: '💎' },
  30: { name: '30-Day Legend',    emoji: '🏆' },
};

interface Props {
  visible: boolean;
  onClose: () => void;
}

export function StreakGoalCompleteModal({ visible, onClose }: Props) {
  const { streakGoal, claimStreakGoalReward, escalateStreakGoal, colors } = useApp();
  const scale   = useRef(new Animated.Value(0.75)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const s = useMemo(() => makeStyles(colors), [colors]);

  useEffect(() => {
    if (visible) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Animated.parallel([
        Animated.spring(scale,   { toValue: 1, tension: 200, friction: 8, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 220, useNativeDriver: true }),
      ]).start();
    } else {
      scale.setValue(0.75);
      opacity.setValue(0);
    }
  }, [visible]);

  const meta      = GOAL_META[streakGoal];
  const xpReward  = STREAK_GOAL_XP[streakGoal];
  const nextGoal  = NEXT_STREAK_GOAL[streakGoal];
  const nextXp    = nextGoal ? STREAK_GOAL_XP[nextGoal] : null;

  function handleClaim() {
    claimStreakGoalReward();
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onClose();
  }

  function handleEscalate() {
    escalateStreakGoal();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    onClose();
  }

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClaim}>
      <View style={s.backdrop}>
        <Animated.View style={[s.sheet, { opacity, transform: [{ scale }] }]}>
          <Text style={s.bigEmoji}>{meta.emoji}</Text>
          <Text style={s.title}>Streak Goal Reached!</Text>
          <Text style={s.sub}>
            You kept your streak going for <Text style={s.highlight}>{streakGoal} days</Text> in a row!
          </Text>

          <View style={s.rewardBox}>
            <Text style={s.rewardLabel}>YOUR REWARD</Text>
            <Text style={s.rewardXp}>+{xpReward} XP</Text>
            <Text style={s.rewardName}>{meta.name}</Text>
          </View>

          <TouchableOpacity style={s.claimBtn} onPress={handleClaim} activeOpacity={0.85}>
            <Text style={s.claimBtnTxt}>Claim {xpReward} XP 🎉</Text>
          </TouchableOpacity>

          {nextGoal && nextXp && (
            <>
              <View style={s.orRow}>
                <View style={s.orLine} />
                <Text style={s.orTxt}>or</Text>
                <View style={s.orLine} />
              </View>

              <TouchableOpacity style={s.riskBtn} onPress={handleEscalate} activeOpacity={0.85}>
                <Text style={s.riskTitle}>🎲 Risk it! Go for {nextGoal} days</Text>
                <Text style={s.riskSub}>
                  Win <Text style={s.riskXp}>+{nextXp} XP</Text> · Lose it all if you break the streak
                </Text>
              </TouchableOpacity>
            </>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    backdrop: {
      flex: 1, backgroundColor: 'rgba(0,0,0,0.8)',
      alignItems: 'center', justifyContent: 'center', padding: Spacing.xl,
    },
    sheet: {
      width: '100%', backgroundColor: c.bg.surface2,
      borderRadius: Radius.sheet, padding: Spacing.xl, gap: Spacing.md,
      alignItems: 'center', borderWidth: 1, borderColor: c.border.default,
    },
    bigEmoji: { fontSize: 64 },
    title: { ...Typography.h1, color: c.text.primary, textAlign: 'center' },
    sub: { ...Typography.body, color: c.text.secondary, textAlign: 'center' },
    highlight: { color: c.brand.coral, fontFamily: 'Inter_600SemiBold' },

    rewardBox: {
      width: '100%', backgroundColor: c.accent.tealTint,
      borderRadius: Radius.card, padding: Spacing.lg,
      alignItems: 'center', gap: 4,
      borderWidth: 1, borderColor: c.accent.gold + '55',
    },
    rewardLabel: { ...Typography.overline, color: c.text.tertiary, textTransform: 'uppercase', letterSpacing: 1 },
    rewardXp: { fontFamily: 'Sora_800ExtraBold', fontSize: 40, color: c.accent.gold },
    rewardName: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },

    claimBtn: {
      width: '100%', backgroundColor: c.brand.coral,
      borderRadius: Radius.button, height: 52,
      alignItems: 'center', justifyContent: 'center',
    },
    claimBtnTxt: { ...Typography.button, color: c.text.onAccent },

    orRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, width: '100%' },
    orLine: { flex: 1, height: 1, backgroundColor: c.border.default },
    orTxt: { ...Typography.bodySm, color: c.text.tertiary },

    riskBtn: {
      width: '100%', backgroundColor: c.bg.overlay,
      borderRadius: Radius.card, padding: Spacing.lg,
      borderWidth: 1.5, borderColor: c.border.default,
      alignItems: 'center', gap: 4,
    },
    riskTitle: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    riskSub: { ...Typography.bodySm, color: c.text.tertiary, textAlign: 'center' },
    riskXp: { color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
  });
}
