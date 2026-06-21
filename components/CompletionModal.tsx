import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Modal,
  View,
  Text,
  Animated,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { playQuack } from '../utils/sound';
import { type ColorPalette } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Spacing, Radius } from '../constants/Spacing';
import type { Challenge } from '../constants/challenges';
import { useApp, XP_PER_LEVEL_CONST, MILESTONE_XP_MAP } from '../context/AppContext';
import { DuckMascot } from './DuckMascot';
import { LevelUpModal } from './LevelUpModal';

const MILESTONE_LABELS: Record<number, string> = {
  3: '3-Day Kickstart',
  7: 'One Week Wonder',
  14: 'Two Week Titan',
  30: '30-Day Legend',
};

const MILESTONE_EMOJIS: Record<number, string> = {
  3: '🎯',
  7: '⚡',
  14: '💎',
  30: '🏆',
};

interface Props {
  visible: boolean;
  challenge: Challenge | null;
  onClose: () => void;
  isLast?: boolean;
}

export function CompletionModal({ visible, challenge, onClose, isLast = false }: Props) {
  const { xp, level, lastGainedXp, pendingMilestone, clearPendingMilestone, colors } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const [showLevelUp, setShowLevelUp] = useState(false);

  const opacity  = useRef(new Animated.Value(0)).current;
  const sheetY   = useRef(new Animated.Value(60)).current;
  const xpWidth  = useRef(new Animated.Value(0)).current;
  const milestoneScale = useRef(new Animated.Value(0)).current;

  // XP bar math
  const prevXp = xp - lastGainedXp;
  const prevLevel = Math.floor(prevXp / XP_PER_LEVEL_CONST) + 1;
  const didLevelUp = level > prevLevel;
  const prevXpInLevel = prevXp % XP_PER_LEVEL_CONST;
  const newXpInLevel  = xp  % XP_PER_LEVEL_CONST;
  const barStartPct   = didLevelUp ? 0 : prevXpInLevel / XP_PER_LEVEL_CONST;
  const barEndPct     = newXpInLevel / XP_PER_LEVEL_CONST;

  useEffect(() => {
    if (visible) {
      opacity.setValue(0);
      sheetY.setValue(60);
      xpWidth.setValue(barStartPct);
      milestoneScale.setValue(0);

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      playQuack();

      const seq: Animated.CompositeAnimation[] = [
        Animated.parallel([
          Animated.timing(opacity,  { toValue: 1,       duration: 220, useNativeDriver: true }),
          Animated.spring(sheetY,   { toValue: 0, tension: 100, friction: 8, useNativeDriver: true }),
        ]),
        Animated.timing(xpWidth, { toValue: barEndPct, duration: 800, useNativeDriver: false }),
      ];

      if (pendingMilestone) {
        seq.push(
          Animated.spring(milestoneScale, { toValue: 1, tension: 100, friction: 7, useNativeDriver: true })
        );
      }

      Animated.sequence(seq).start();
    }
  }, [visible]);

  function handleClose() {
    if (pendingMilestone) clearPendingMilestone();
    if (didLevelUp) {
      setShowLevelUp(true);
    } else {
      onClose();
    }
  }

  function handleLevelUpClose() {
    setShowLevelUp(false);
    onClose();
  }

  if (!challenge) return null;

  const bonusXp = pendingMilestone ? MILESTONE_XP_MAP[pendingMilestone] : 0;

  return (
    <>
    {showLevelUp && (
      <LevelUpModal visible={showLevelUp} level={level} onClose={handleLevelUpClose} />
    )}
    <Modal visible={visible} transparent animationType="none" onRequestClose={handleClose}>
      <Animated.View style={[styles.backdrop, { opacity }]}>
        <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetY }] }]}>

          {/* Animated duck mascot — the star of the show */}
          <DuckMascot visible={visible} />

          <Text style={styles.headline}>Challenge Complete!</Text>
          <Text style={styles.challengeName}>{challenge.title}</Text>

          {/* XP earned */}
          <View style={styles.xpRow}>
            <Text style={styles.xpBig}>+{challenge.xp}</Text>
            <Text style={styles.xpLabel}> XP</Text>
          </View>

          {/* Milestone bonus */}
          {pendingMilestone && (
            <Animated.View style={[styles.milestoneCard, { transform: [{ scale: milestoneScale }] }]}>
              <Text style={styles.milestoneEmoji}>{MILESTONE_EMOJIS[pendingMilestone]}</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.milestoneName}>{MILESTONE_LABELS[pendingMilestone]}</Text>
                <Text style={styles.milestoneBonus}>+{bonusXp} XP bonus!</Text>
              </View>
            </Animated.View>
          )}

          {/* Level-up badge */}
          {didLevelUp && (
            <View style={styles.levelUpBadge}>
              <Text style={styles.levelUpText}>⬆️ Level Up! Now Level {level}</Text>
            </View>
          )}

          {/* XP progress bar */}
          <View style={styles.barTrack}>
            <Animated.View
              style={[
                styles.barFill,
                {
                  width: xpWidth.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
          <Text style={styles.levelText}>
            Level {level} · {newXpInLevel} / {XP_PER_LEVEL_CONST} XP
          </Text>

          <TouchableOpacity style={styles.btn} onPress={handleClose} activeOpacity={0.85}>
            <Text style={styles.btnLabel}>
              {isLast ? 'Well done! See you tomorrow 🌙' : 'Keep going 🚀'}
            </Text>
          </TouchableOpacity>

        </Animated.View>
      </Animated.View>
    </Modal>
    </>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.80)',
      justifyContent: 'flex-end',
      alignItems: 'center',
    },
    sheet: {
      width: '100%',
      backgroundColor: c.bg.surface2,
      borderTopLeftRadius: Radius.sheet,
      borderTopRightRadius: Radius.sheet,
      padding: Spacing.xl,
      paddingTop: Spacing.xl,
      paddingBottom: 48,
      alignItems: 'center',
      gap: Spacing.md,
      borderTopWidth: 1.5,
      borderColor: c.brand.coral + '55',
    },
    headline: {
      ...Typography.h1,
      color: c.text.primary,
      textAlign: 'center',
      marginTop: Spacing.sm,
    },
    challengeName: {
      ...Typography.body,
      color: c.text.secondary,
      textAlign: 'center',
      paddingHorizontal: Spacing.xl,
    },
    xpRow: {
      flexDirection: 'row',
      alignItems: 'baseline',
      marginTop: Spacing.xs,
    },
    xpBig: {
      fontFamily: 'Sora_800ExtraBold',
      fontSize: 52,
      color: c.accent.gold,
      lineHeight: 62,
    },
    xpLabel: { ...Typography.h2, color: c.accent.gold },
    milestoneCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: Spacing.md,
      backgroundColor: c.brand.coralTint,
      borderRadius: Radius.card,
      padding: Spacing.md,
      width: '100%',
      borderWidth: 1,
      borderColor: c.brand.coral + '55',
    },
    milestoneEmoji: { fontSize: 28 },
    milestoneName: { ...Typography.body, color: c.brand.coral, fontFamily: 'Inter_600SemiBold' },
    milestoneBonus: { ...Typography.bodySm, color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
    levelUpBadge: {
      backgroundColor: c.accent.tealTint,
      borderRadius: Radius.pill,
      paddingHorizontal: Spacing.md,
      paddingVertical: Spacing.xs,
      borderWidth: 1,
      borderColor: c.accent.teal + '55',
    },
    levelUpText: { ...Typography.bodySm, color: c.accent.teal, fontFamily: 'Inter_600SemiBold' },
    barTrack: {
      width: '100%',
      height: 10,
      backgroundColor: c.bg.overlay,
      borderRadius: Radius.pill,
      overflow: 'hidden',
      marginTop: Spacing.xs,
    },
    barFill: {
      height: '100%',
      backgroundColor: c.brand.coral,
      borderRadius: Radius.pill,
    },
    levelText: { ...Typography.bodySm, color: c.text.tertiary },
    btn: {
      backgroundColor: c.brand.coral,
      borderRadius: Radius.button,
      height: 54,
      width: '100%',
      alignItems: 'center',
      justifyContent: 'center',
      marginTop: Spacing.lg,
    },
    btnLabel: { ...Typography.button, color: c.text.onAccent },
  });
}
