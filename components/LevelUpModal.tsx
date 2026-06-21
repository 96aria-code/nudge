import { useRef, useEffect, useMemo } from 'react';
import { View, Text, Animated, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { playLevelUp } from '../utils/sound';
import { type ColorPalette } from '../constants/Colors';
import { Typography } from '../constants/Typography';
import { Radius } from '../constants/Spacing';
import { useApp } from '../context/AppContext';

const { width: W, height: H } = Dimensions.get('window');
const MAX_PARTICLES = 24;
const MAX_RINGS = 4;

interface Tier {
  particles: number;
  rings: number;
  label: string;
  sub: string;
  badgeColors: string[];
  particleColors: string[];
}

function getTier(level: number): { tier: number; config: Tier } {
  if (level >= 21) return {
    tier: 4,
    config: {
      particles: 24, rings: 4,
      label: '🏆 LEGENDARY!', sub: `You reached Level ${level}`,
      badgeColors: ['#FFD700', '#FF6B45'],
      particleColors: ['#FFD700', '#FF6B45', '#2DD4BF', '#FFFFFF', '#FF6B45', '#FFD700'],
    },
  };
  if (level >= 11) return {
    tier: 3,
    config: {
      particles: 18, rings: 3,
      label: '💎 EPIC!', sub: `Level ${level} unlocked`,
      badgeColors: ['#2DD4BF', '#FFD700'],
      particleColors: ['#FF6B45', '#FFC857', '#2DD4BF', '#FFFFFF'],
    },
  };
  if (level >= 6) return {
    tier: 2,
    config: {
      particles: 12, rings: 2,
      label: '⚡ LEVEL UP!', sub: `Reached Level ${level}`,
      badgeColors: ['#FF6B45', '#FFC857'],
      particleColors: ['#FF6B45', '#FFC857', '#FFFFFF'],
    },
  };
  return {
    tier: 1,
    config: {
      particles: 8, rings: 1,
      label: '✨ LEVEL UP!', sub: `Now Level ${level}`,
      badgeColors: ['#FF6B45', '#FFC857'],
      particleColors: ['#FF6B45', '#FFC857'],
    },
  };
}

interface Props {
  visible: boolean;
  level: number;
  onClose: () => void;
}

export function LevelUpModal({ visible, level, onClose }: Props) {
  const { colors } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);
  const { tier, config } = getTier(level);

  const backdropOp = useRef(new Animated.Value(0)).current;
  const badgeScale  = useRef(new Animated.Value(0)).current;
  const badgeRotate = useRef(new Animated.Value(0)).current;
  const titleOp    = useRef(new Animated.Value(0)).current;
  const titleSlide = useRef(new Animated.Value(30)).current;

  const rings = useRef(
    Array.from({ length: MAX_RINGS }, () => ({
      scale: new Animated.Value(0),
      opacity: new Animated.Value(0),
    }))
  ).current;

  const particles = useRef(
    Array.from({ length: MAX_PARTICLES }, () => ({
      x:       new Animated.Value(0),
      y:       new Animated.Value(0),
      opacity: new Animated.Value(0),
      scale:   new Animated.Value(0),
    }))
  ).current;

  const btnOp = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) return;

    backdropOp.setValue(0);
    badgeScale.setValue(0);
    badgeRotate.setValue(0);
    titleOp.setValue(0);
    titleSlide.setValue(30);
    btnOp.setValue(0);
    rings.forEach(r => { r.scale.setValue(0); r.opacity.setValue(0); });
    particles.forEach(p => { p.x.setValue(0); p.y.setValue(0); p.opacity.setValue(0); p.scale.setValue(0); });

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 150);
    if (tier >= 2) setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy), 350);
    if (tier >= 3) setTimeout(() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium), 550);
    if (tier >= 4) setTimeout(() => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success), 750);

    playLevelUp(tier);

    Animated.timing(backdropOp, { toValue: 1, duration: 250, useNativeDriver: true }).start();

    Animated.spring(badgeScale, {
      toValue: 1, tension: 200, friction: 6, useNativeDriver: true,
    }).start();

    if (tier >= 2) {
      setTimeout(() => {
        Animated.sequence([
          Animated.timing(badgeRotate, { toValue: 1,  duration: 80, useNativeDriver: true }),
          Animated.timing(badgeRotate, { toValue: -1, duration: 80, useNativeDriver: true }),
          Animated.timing(badgeRotate, { toValue: 0,  duration: 80, useNativeDriver: true }),
        ]).start();
      }, 300);
    }

    rings.slice(0, config.rings).forEach((ring, i) => {
      const delay = 100 + i * 120;
      setTimeout(() => {
        Animated.parallel([
          Animated.timing(ring.scale,   { toValue: tier >= 3 ? 4 : 3, duration: 700, useNativeDriver: true }),
          Animated.timing(ring.opacity, { toValue: 0, duration: 700, useNativeDriver: true }),
        ]).start();
        ring.opacity.setValue(tier >= 3 ? 0.7 : 0.5);
      }, delay);
    });

    const activeParticles = config.particles;
    particles.slice(0, activeParticles).forEach((p, i) => {
      const angle = (i / activeParticles) * Math.PI * 2;
      const dist  = 90 + Math.random() * (tier * 30);
      const tx = Math.cos(angle) * dist;
      const ty = Math.sin(angle) * dist;
      const delay = 80 + Math.random() * 120;

      setTimeout(() => {
        p.scale.setValue(1);
        p.opacity.setValue(1);
        Animated.parallel([
          Animated.timing(p.x,       { toValue: tx, duration: 600, useNativeDriver: true }),
          Animated.timing(p.y,       { toValue: ty, duration: 600, useNativeDriver: true }),
          Animated.timing(p.opacity, { toValue: 0,  duration: 600, useNativeDriver: true }),
          Animated.timing(p.scale,   { toValue: 0,  duration: 600, useNativeDriver: true }),
        ]).start();
      }, delay);
    });

    setTimeout(() => {
      Animated.parallel([
        Animated.timing(titleOp,    { toValue: 1, duration: 300, useNativeDriver: true }),
        Animated.spring(titleSlide, { toValue: 0, tension: 120, friction: 8, useNativeDriver: true }),
      ]).start();
    }, 200);

    setTimeout(() => {
      Animated.timing(btnOp, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    }, 1000);

    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  const badgeDeg = badgeRotate.interpolate({ inputRange: [-1, 1], outputRange: ['-12deg', '12deg'] });

  return (
    <Animated.View style={[styles.backdrop, { opacity: backdropOp }]}>
      <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />

      {rings.slice(0, config.rings).map((ring, i) => (
        <Animated.View
          key={i}
          style={[
            styles.ring,
            {
              borderColor: config.badgeColors[i % config.badgeColors.length],
              opacity: ring.opacity,
              transform: [{ scale: ring.scale }],
            },
          ]}
        />
      ))}

      {particles.slice(0, config.particles).map((p, i) => {
        const color = config.particleColors[i % config.particleColors.length];
        const size  = 6 + (i % 3) * 4;
        return (
          <Animated.View
            key={i}
            style={[
              styles.particle,
              {
                width: size, height: size, borderRadius: size / 2,
                backgroundColor: color,
                opacity: p.opacity,
                transform: [{ translateX: p.x }, { translateY: p.y }, { scale: p.scale }],
              },
            ]}
          />
        );
      })}

      <Animated.View style={[styles.badge, { transform: [{ scale: badgeScale }, { rotate: badgeDeg }] }]}>
        <View style={[styles.badgeInner, { borderColor: config.badgeColors[0] }]}>
          <Text style={styles.badgeNum}>{level}</Text>
          <Text style={styles.badgeLbl}>LEVEL</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.textBlock, { opacity: titleOp, transform: [{ translateY: titleSlide }] }]}>
        <Text style={styles.headline}>{config.label}</Text>
        <Text style={styles.sub}>{config.sub}</Text>
      </Animated.View>

      <Animated.View style={[styles.tapHint, { opacity: btnOp }]}>
        <Text style={styles.tapHintTxt}>Tap to continue</Text>
      </Animated.View>
    </Animated.View>
  );
}

const RING_SIZE = 120;

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    backdrop: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0,0,0,0.88)',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 999,
    },
    ring: {
      position: 'absolute',
      width: RING_SIZE, height: RING_SIZE, borderRadius: RING_SIZE / 2,
      borderWidth: 3,
    },
    particle: {
      position: 'absolute',
    },
    badge: { alignItems: 'center', justifyContent: 'center' },
    badgeInner: {
      width: 140, height: 140, borderRadius: 70,
      borderWidth: 4,
      backgroundColor: c.bg.surface2,
      alignItems: 'center', justifyContent: 'center',
      shadowColor: c.brand.coral,
      shadowOpacity: 0.6,
      shadowRadius: 30,
      shadowOffset: { width: 0, height: 0 },
      elevation: 20,
    },
    badgeNum: {
      fontFamily: 'Sora_800ExtraBold',
      fontSize: 64,
      color: c.accent.gold,
      lineHeight: 72,
    },
    badgeLbl: {
      fontFamily: 'Inter_600SemiBold',
      fontSize: 11,
      letterSpacing: 2,
      color: c.text.tertiary,
    },
    textBlock: { alignItems: 'center', marginTop: 40, gap: 8 },
    headline: {
      fontFamily: 'Sora_800ExtraBold',
      fontSize: 32,
      color: c.text.primary,
      textAlign: 'center',
    },
    sub: { ...Typography.body, color: c.text.secondary, textAlign: 'center' },
    tapHint: { position: 'absolute', bottom: 80 },
    tapHintTxt: { ...Typography.bodySm, color: c.text.tertiary },
  });
}
