import { useRef, useMemo } from 'react';
import {
  Modal,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Animated,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { type ColorPalette } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import type { Challenge } from '../constants/challenges';
import { useApp } from '../context/AppContext';

interface Props {
  challenge: Challenge | null;
  onClose: () => void;
  onComplete: (challenge: Challenge) => void;
  onUndo?: (challenge: Challenge) => void;
}

export function ChallengeDetail({ challenge, onClose, onComplete, onUndo }: Props) {
  const { isCompleted, colors } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const scale = useRef(new Animated.Value(1)).current;

  if (!challenge) return null;

  const done = isCompleted(challenge.id);
  const paceColor = challenge.pace === 'Gentle' ? colors.accent.teal : colors.brand.coral;
  const paceBg = challenge.pace === 'Gentle' ? colors.accent.tealTint : colors.brand.coralTint;

  function handleStart() {
    if (!challenge) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Animated.sequence([
      Animated.timing(scale, { toValue: 0.96, duration: 80, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start(() => {
      onComplete(challenge);
    });
  }

  function handleUndo() {
    if (!challenge) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onUndo?.(challenge);
  }

  return (
    <Modal visible={!!challenge} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.headerEmoji}>{challenge.emoji}</Text>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>
            {/* Meta row */}
            <View style={styles.metaRow}>
              <View style={[styles.chip, { backgroundColor: paceBg }]}>
                <Text style={[styles.chipTxt, { color: paceColor }]}>{challenge.pace}</Text>
              </View>
              <Text style={styles.metaTxt}>⏱ {challenge.durationMin} min</Text>
              <View style={styles.xpChip}>
                <Text style={styles.xpTxt}>⭐ {challenge.xp} XP</Text>
              </View>
            </View>

            <Text style={styles.overline}>{challenge.category.toUpperCase()}</Text>
            <Text style={styles.title}>{challenge.title}</Text>
            <Text style={styles.desc}>{challenge.description}</Text>

            {/* Pro tip */}
            <View style={styles.tipCard}>
              <Text style={styles.tipIcon}>🔥</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.tipLabel}>Spark's pro tip</Text>
                <Text style={styles.tipBody}>{challenge.proTip}</Text>
              </View>
            </View>
          </ScrollView>

          {/* CTA */}
          <View style={styles.cta}>
            {done ? (
              <View style={styles.doneGroup}>
                <View style={[styles.btn, styles.doneBtn]}>
                  <Text style={styles.doneBtnTxt}>✓ Already completed</Text>
                </View>
                {onUndo && (
                  <TouchableOpacity style={styles.undoBtn} onPress={handleUndo} activeOpacity={0.7}>
                    <Text style={styles.undoTxt}>↩ Undo completion</Text>
                  </TouchableOpacity>
                )}
              </View>
            ) : (
              <Animated.View style={{ transform: [{ scale }], width: '100%' }}>
                <TouchableOpacity style={styles.btn} onPress={handleStart} activeOpacity={0.85}>
                  <Text style={styles.btnTxt}>Mark as Done ✓</Text>
                </TouchableOpacity>
              </Animated.View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    backdrop: {
      flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end',
    },
    sheet: {
      backgroundColor: c.bg.surface2,
      borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
      maxHeight: '90%', borderTopWidth: 1, borderColor: c.border.default,
    },
    header: {
      flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
      padding: Spacing.xl, paddingBottom: Spacing.sm,
    },
    headerEmoji: { fontSize: 48 },
    closeBtn: {
      width: 36, height: 36, borderRadius: 18,
      backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center',
    },
    closeTxt: { ...Typography.body, color: c.text.secondary },
    body: { paddingHorizontal: Spacing.xl, paddingBottom: Spacing.lg, gap: Spacing.md },
    metaRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, flexWrap: 'wrap' },
    chip: { paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.pill },
    chipTxt: { ...Typography.bodySm, fontFamily: 'Inter_600SemiBold' },
    metaTxt: { ...Typography.bodySm, color: c.text.secondary },
    xpChip: { backgroundColor: c.bg.overlay, paddingHorizontal: Spacing.sm, paddingVertical: 3, borderRadius: Radius.pill },
    xpTxt: { ...Typography.bodySm, color: c.accent.gold },
    overline: { ...Typography.overline, color: c.text.secondary, textTransform: 'uppercase' },
    title: { ...Typography.h1, color: c.text.primary },
    desc: { ...Typography.bodyLg, color: c.text.secondary, lineHeight: 26 },
    tipCard: {
      backgroundColor: c.bg.surface1, borderRadius: Radius.card,
      padding: Spacing.lg, flexDirection: 'row', gap: Spacing.md,
      borderWidth: 1, borderColor: c.border.default,
    },
    tipIcon: { fontSize: 24 },
    tipLabel: { ...Typography.overline, color: c.brand.coral, textTransform: 'uppercase', marginBottom: 4 },
    tipBody: { ...Typography.body, color: c.text.secondary },
    cta: { padding: Spacing.xl, paddingBottom: 40 },
    btn: {
      backgroundColor: c.brand.coral, borderRadius: Radius.button,
      height: 52, alignItems: 'center', justifyContent: 'center',
    },
    btnTxt: { ...Typography.button, color: c.text.onAccent },
    doneGroup: { gap: Spacing.sm },
    doneBtn: { backgroundColor: c.bg.overlay },
    doneBtnTxt: { ...Typography.button, color: c.semantic.success },
    undoBtn: {
      height: 44, alignItems: 'center', justifyContent: 'center',
      borderRadius: Radius.button, borderWidth: 1, borderColor: c.border.default,
    },
    undoTxt: { ...Typography.body, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
  });
}
