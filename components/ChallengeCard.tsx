import { useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import type { Challenge } from '../constants/challenges';
import { useApp } from '../context/AppContext';
import type { ColorPalette } from '../constants/Colors';

interface Props {
  challenge: Challenge;
  onPress: (challenge: Challenge) => void;
  size?: 'hero' | 'compact';
  fill?: boolean;
}

export function ChallengeCard({ challenge, onPress, size = 'compact', fill }: Props) {
  const { isCompleted, colors } = useApp();
  const done = isCompleted(challenge.id);
  const s = useMemo(() => makeStyles(colors), [colors]);

  const paceColor = challenge.pace === 'Gentle' ? colors.accent.teal : colors.brand.coral;
  const paceBg    = challenge.pace === 'Gentle' ? colors.accent.tealTint : colors.brand.coralTint;

  return (
    <TouchableOpacity
      style={[s.card, size === 'hero' && s.heroCard, fill && s.fillCard, done && s.doneCard]}
      onPress={() => onPress(challenge)}
      activeOpacity={0.85}
    >
      <View style={s.top}>
        <Text style={s.emoji}>{challenge.emoji}</Text>
        {done ? (
          <View style={s.doneBadge}>
            <Text style={s.doneBadgeText}>✓ Done</Text>
          </View>
        ) : (
          <View style={[s.paceChip, { backgroundColor: paceBg }]}>
            <Text style={[s.paceText, { color: paceColor }]}>{challenge.pace}</Text>
          </View>
        )}
      </View>

      <Text style={s.overline}>{challenge.category.toUpperCase()}</Text>
      <Text style={[s.title, size === 'hero' && s.heroTitle]} numberOfLines={size === 'compact' ? 2 : 3}>
        {challenge.title}
      </Text>

      <View style={s.meta}>
        <Text style={s.metaText}>⏱ {challenge.durationMin} min</Text>
        <View style={s.xpChip}>
          <Text style={s.xpText}>⭐ {challenge.xp} XP</Text>
        </View>
      </View>
    </TouchableOpacity>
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
      gap: Spacing.xs,
      width: 200,
    },
    heroCard: { width: '100%' },
    fillCard: { width: '100%' },
    doneCard: { opacity: 0.65, borderColor: c.semantic.success },
    doneBadge: {
      backgroundColor: c.semantic.success,
      borderRadius: Radius.pill,
      paddingHorizontal: Spacing.sm,
      paddingVertical: 3,
    },
    doneBadgeText: {
      ...Typography.bodySm,
      color: '#FFFFFF',
      fontFamily: 'Inter_600SemiBold',
    },
    top: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: Spacing.xs,
    },
    emoji: { fontSize: 28 },
    paceChip: { paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.pill },
    paceText: { ...Typography.bodySm, fontFamily: 'Inter_600SemiBold' },
    overline: { ...Typography.overline, color: c.text.secondary },
    title: { ...Typography.body, color: c.text.primary, fontFamily: 'Sora_600SemiBold' },
    heroTitle: { ...Typography.h3, color: c.text.primary },
    meta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginTop: Spacing.xs },
    metaText: { ...Typography.bodySm, color: c.text.secondary },
    xpChip: { backgroundColor: c.bg.overlay, paddingHorizontal: Spacing.sm, paddingVertical: 2, borderRadius: Radius.pill },
    xpText: { ...Typography.bodySm, color: c.accent.gold },
  });
}
