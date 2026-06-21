import { useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, Modal, ScrollView,
  TouchableOpacity, Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { type ColorPalette } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import { useApp, XP_PER_LEVEL_CONST } from '../context/AppContext';
import { CHALLENGES } from '../constants/challenges';

interface Props {
  visible: boolean;
  onClose: () => void;
  onTriggerLevelUp: () => void;
  onTriggerCompletion: () => void;
}

export function DevTools({ visible, onClose, onTriggerLevelUp, onTriggerCompletion }: Props) {
  const router = useRouter();
  const {
    xp, level, streak, completedIds,
    userName, userInterests, authProvider,
    addXp, resetOnboarding, resetAll, resetCompletedChallenges,
    colors,
  } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const [showState, setShowState] = useState(false);

  const xpToNextLevel = XP_PER_LEVEL_CONST - (xp % XP_PER_LEVEL_CONST);

  function btn(label: string, action: () => void, color: string = colors.bg.overlay, textColor: string = colors.text.primary) {
    return (
      <TouchableOpacity
        style={[styles.devBtn, { backgroundColor: color }]}
        onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); action(); }}
        activeOpacity={0.8}
      >
        <Text style={[styles.devBtnTxt, { color: textColor }]}>{label}</Text>
      </TouchableOpacity>
    );
  }

  function handleResetOnboarding() {
    resetOnboarding();
    onClose();
    setTimeout(() => router.replace('/onboarding' as any), 100);
  }

  function handleResetAll() {
    resetAll();
    onClose();
    setTimeout(() => router.replace('/onboarding' as any), 100);
  }

  const stateSnapshot = JSON.stringify({
    xp, level, streak,
    completedIds: completedIds.length + ' challenges',
    userName, userInterests,
    authProvider,
  }, null, 2);

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={styles.title}>🛠 Developer Tools</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <Text style={styles.closeTxt}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.body}>

            <View style={styles.stateCard}>
              <Text style={styles.stateLine}>Level {level}  ·  {xp} XP  ·  {streak}🔥  ·  {completedIds.length} done</Text>
              <Text style={styles.stateLine}>{xpToNextLevel} XP to next level</Text>
            </View>

            <Text style={styles.groupLabel}>ADD XP</Text>
            <View style={styles.btnRow}>
              {btn('+10 XP',   () => addXp(10))}
              {btn('+50 XP',   () => addXp(50))}
              {btn('+100 XP',  () => addXp(100))}
              {btn('+500 XP',  () => addXp(500))}
            </View>
            <View style={styles.btnRow}>
              {btn(`+${xpToNextLevel} XP (next lvl)`, () => addXp(xpToNextLevel), colors.accent.tealTint, colors.accent.teal)}
            </View>

            <Text style={styles.groupLabel}>TEST ANIMATIONS</Text>
            <View style={styles.btnRow}>
              {btn('🦆 Completion Modal', () => { onClose(); setTimeout(onTriggerCompletion, 200); }, colors.brand.coralTint, colors.brand.coral)}
              {btn(`⬆️ Level Up (Lv${level})`, () => { onClose(); setTimeout(onTriggerLevelUp, 200); }, colors.bg.surface1, colors.accent.gold)}
            </View>

            <Text style={styles.groupLabel}>CHALLENGES</Text>
            <View style={styles.infoCard}>
              <Text style={styles.infoTxt}>Total challenges: {CHALLENGES.length}</Text>
              <Text style={styles.infoTxt}>Completed: {completedIds.length}</Text>
              <Text style={styles.infoTxt}>Remaining: {CHALLENGES.length - completedIds.length}</Text>
              {btn('Reset completed challenges', () => {
                resetCompletedChallenges();
                onClose();
              }, '#2D0A0A', '#FB7185')}
            </View>

            <Text style={styles.groupLabel}>STATE</Text>
            <TouchableOpacity style={styles.infoCard} onPress={() => setShowState(s => !s)} activeOpacity={0.8}>
              <Text style={styles.infoTxt}>{showState ? 'Hide state ▲' : 'Show state JSON ▼'}</Text>
            </TouchableOpacity>
            {showState && (
              <View style={styles.jsonCard}>
                <Text style={styles.jsonTxt}>{stateSnapshot}</Text>
              </View>
            )}

            <Text style={[styles.groupLabel, { color: colors.semantic.error }]}>DANGER ZONE</Text>
            <View style={styles.btnRow}>
              {btn('↩ Reset Onboarding', handleResetOnboarding, '#2D0A0A', colors.semantic.error)}
              {btn('💥 Reset Everything', handleResetAll, '#2D0A0A', colors.semantic.error)}
            </View>

            <View style={{ height: Spacing.xl }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.8)', justifyContent: 'flex-end' },
    sheet: {
      backgroundColor: c.bg.surface2,
      borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet,
      maxHeight: '90%',
      borderTopWidth: 1, borderColor: c.brand.coral + '66',
    },
    header: {
      flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
      padding: Spacing.lg,
      borderBottomWidth: 1, borderColor: c.border.default,
    },
    title: { fontFamily: 'Sora_600SemiBold', fontSize: 18, color: c.text.primary },
    closeBtn: { padding: Spacing.sm },
    closeTxt: { ...Typography.h3, color: c.text.tertiary },
    body: { padding: Spacing.lg, gap: Spacing.md },
    stateCard: {
      backgroundColor: c.bg.overlay, borderRadius: Radius.card,
      padding: Spacing.md, gap: 4,
    },
    stateLine: { fontFamily: 'Inter_400Regular', fontSize: 13, color: c.text.secondary },
    groupLabel: {
      fontFamily: 'Inter_600SemiBold', fontSize: 10,
      letterSpacing: 1.2, color: c.text.tertiary,
      textTransform: 'uppercase', marginTop: Spacing.xs,
    },
    btnRow: { flexDirection: 'row', gap: Spacing.sm, flexWrap: 'wrap' },
    devBtn: {
      flex: 1, minWidth: 100,
      paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md,
      borderRadius: Radius.button,
      alignItems: 'center',
      borderWidth: 1, borderColor: c.border.default,
    },
    devBtnTxt: { fontFamily: 'Inter_600SemiBold', fontSize: 13 },
    infoCard: {
      backgroundColor: c.bg.overlay, borderRadius: Radius.card,
      padding: Spacing.md, gap: 4,
    },
    infoTxt: { fontFamily: 'Inter_400Regular', fontSize: 13, color: c.text.secondary },
    jsonCard: {
      backgroundColor: c.bg.canvas, borderRadius: Radius.card,
      padding: Spacing.md,
      borderWidth: 1, borderColor: c.border.default,
    },
    jsonTxt: {
      fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
      fontSize: 11, color: c.accent.teal, lineHeight: 18,
    },
  });
}
