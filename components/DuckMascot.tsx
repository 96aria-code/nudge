import { useRef, useEffect, useMemo } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Image } from 'expo-image';
import { type ColorPalette } from '../constants/Colors';
import { Radius, Spacing } from '../constants/Spacing';
import { useApp } from '../context/AppContext';

interface Props {
  visible: boolean;
}

const DUCK = require('../assets/images/duck.gif');

export function DuckMascot({ visible }: Props) {
  const { colors } = useApp();
  const styles = useMemo(() => makeStyles(colors), [colors]);

  const popScale = useRef(new Animated.Value(0)).current;
  const quackOp  = useRef(new Animated.Value(0)).current;
  const quackSc  = useRef(new Animated.Value(0.5)).current;

  useEffect(() => {
    if (visible) {
      popScale.setValue(0);
      quackOp.setValue(0);
      quackSc.setValue(0.5);

      Animated.spring(popScale, {
        toValue: 1,
        tension: 200,
        friction: 6,
        useNativeDriver: true,
      }).start(() => {
        Animated.parallel([
          Animated.spring(quackSc, { toValue: 1, tension: 220, friction: 7, useNativeDriver: true }),
          Animated.timing(quackOp, { toValue: 1, duration: 150, useNativeDriver: true }),
        ]).start();
      });
    }
  }, [visible]);

  return (
    <Animated.View style={[styles.root, { transform: [{ scale: popScale }] }]}>

      {/* "Quack!" speech bubble */}
      <Animated.View style={[styles.bubble, { opacity: quackOp, transform: [{ scale: quackSc }] }]}>
        <Text style={styles.bubbleTxt}>Quack! 🎉</Text>
        <View style={styles.bubbleTail} />
      </Animated.View>

      <Image
        source={DUCK}
        style={styles.duck}
        contentFit="contain"
        autoplay
      />
    </Animated.View>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    root: {
      alignItems: 'center',
      gap: 6,
    },
    bubble: {
      backgroundColor: c.bg.surface2,
      borderRadius: Radius.card,
      borderWidth: 1.5,
      borderColor: c.brand.coral + 'AA',
      paddingHorizontal: Spacing.lg,
      paddingVertical: Spacing.sm,
      alignItems: 'center',
      shadowColor: c.brand.coral,
      shadowOpacity: 0.35,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 3 },
      elevation: 8,
    },
    bubbleTxt: {
      fontFamily: 'Sora_600SemiBold',
      fontSize: 18,
      color: c.text.primary,
      letterSpacing: 0.2,
    },
    bubbleTail: {
      position: 'absolute',
      bottom: -9,
      width: 0,
      height: 0,
      borderLeftWidth: 8,
      borderRightWidth: 8,
      borderTopWidth: 9,
      borderLeftColor: 'transparent',
      borderRightColor: 'transparent',
      borderTopColor: c.brand.coral + 'AA',
    },
    duck: {
      width: 152,
      height: 184,
    },
  });
}
