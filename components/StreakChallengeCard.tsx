import { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import type { ColorPalette } from '../constants/Colors';
import { useApp, STREAK_GOAL_XP, getActiveMilestone, MILESTONE_XP_MAP, type StreakGoal } from '../context/AppContext';

export { getActiveMilestone, MILESTONE_XP_MAP };

const GOAL_META: Record<StreakGoal, { name: string; emoji: string; tagline: string }> = {
  3:  { name: '3-Day Kickstart',  emoji: '🎯', tagline: 'Build the habit. 3 days in a row.' },
  7:  { name: 'One Week Wonder',  emoji: '⚡', tagline: 'A full week of showing up.' },
  14: { name: 'Two Week Titan',   emoji: '💎', tagline: 'Fourteen days. No excuses.' },
  30: { name: '30-Day Legend',    emoji: '🏆', tagline: 'A full month. Legendary.' },
};

export function StreakChallengeCard() {
  const { streak, streakGoal, streakGoalClaimed, colors } = useApp();
  const meta = GOAL_META[streakGoal];
  const bonusXp = STREAK_GOAL_XP[streakGoal];
  const daysLeft = Math.max(0, streakGoal - streak);
  const progress = Math.min(streak / streakGoal, 1);
  const reached = streak >= streakGoal && !streakGoalClaimed;
  const useDots = streakGoal <= 7;
  const s = useMemo(() => makeStyles(colors), [colors]);

  return (
    <View style={[s.card, reached && s.cardReached]}>
      <View style={s.header}>
        <Text style={s.emoji}>{meta.emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={s.name}>{meta.name}</Text>
          <Text style={s.tagline}>{meta.tagline}</Text>
        </View>
        <View style={[s.bonusPill, reached && s.bonusPillReached]}>
          <Text style={[s.bonusTxt, reached && s.bonusTxtReached]}>+{bonusXp} XP</Text>
        </View>
      </View>

      {useDots ? (
        <View style={s.dotsRow}>
          {Array.from({ length: streakGoal }).map((_, i) => (
            <View key={i} style={[s.dot, i < streak && s.dotFilled]} />
          ))}
          <Text style={s.dotLabel}>{streak} / {streakGoal} days</Text>
        </View>
      ) : (
        <View style={s.barSection}>
          <View style={s.barTrack}>
            <View style={[s.barFill, { width: `${progress * 100}%` as any }]} />
          </View>
          <Text style={s.barLabel}>{streak} / {streakGoal} days</Text>
        </View>
      )}

      <Text style={[s.footer, reached && s.footerReached]}>
        {reached
          ? '🎉 Goal reached! Complete it in Today to claim or risk it for more.'
          : streakGoalClaimed
            ? '✅ Reward claimed! Keep going for the next challenge.'
            : `${daysLeft} day${daysLeft === 1 ? '' : 's'} to go · Reward unlocks at day ${streakGoal}`}
      </Text>
    </View>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    card: {
      backgroundColor: c.bg.surface1,
      borderRadius: Radius.card,
      padding: Spacing.lg,
      borderWidth: 1,
      borderColor: c.border.default,
      gap: Spacing.md,
    },
    cardReached: { borderColor: c.accent.gold, backgroundColor: c.accent.tealTint },
    header: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.md },
    emoji: { fontSize: 28, marginTop: 2 },
    name: { fontFamily: 'Sora_600SemiBold', fontSize: 16, color: c.text.primary },
    tagline: { ...Typography.bodySm, color: c.text.secondary, marginTop: 2 },
    bonusPill: {
      backgroundColor: c.bg.overlay, borderRadius: Radius.pill,
      paddingHorizontal: Spacing.sm, paddingVertical: 4, alignSelf: 'flex-start',
    },
    bonusPillReached: { backgroundColor: c.accent.gold + '33' },
    bonusTxt: { ...Typography.bodySm, color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
    bonusTxtReached: { color: c.accent.gold },
    dotsRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
    dot: {
      width: 20, height: 20, borderRadius: 10,
      backgroundColor: c.bg.overlay, borderWidth: 1.5, borderColor: c.border.default,
    },
    dotFilled: { backgroundColor: c.brand.coral, borderColor: c.brand.coral },
    dotLabel: { ...Typography.bodySm, color: c.text.tertiary, marginLeft: Spacing.xs },
    barSection: { gap: 6 },
    barTrack: { height: 8, backgroundColor: c.bg.overlay, borderRadius: Radius.pill, overflow: 'hidden' },
    barFill: { height: '100%', backgroundColor: c.brand.coral, borderRadius: Radius.pill },
    barLabel: { ...Typography.bodySm, color: c.text.tertiary },
    footer: { ...Typography.bodySm, color: c.text.secondary },
    footerReached: { color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
  });
}
