import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { Spacing } from '../../constants/Spacing';

export default function TodayScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.greeting}>Good morning 👋</Text>
          <Text style={styles.streak}>3 🔥</Text>
        </View>

        <Text style={styles.sectionLabel}>TODAY'S NUDGE</Text>

        <View style={styles.heroCard}>
          <Text style={styles.overline}>SOCIAL · GENTLE</Text>
          <Text style={styles.cardTitle}>Say hi to someone you haven't talked to in a while</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.metaText}>⏱ 5 min</Text>
            <View style={styles.xpChip}>
              <Text style={styles.xpText}>⭐ 20 XP</Text>
            </View>
          </View>
          <View style={styles.startButton}>
            <Text style={styles.startLabel}>Start Challenge</Text>
          </View>
        </View>

        <Text style={styles.sectionLabel}>MORE TO TRY</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg.canvas },
  scroll: { flex: 1 },
  content: { padding: Spacing.screenPadding, gap: Spacing.lg },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { ...Typography.h1, color: Colors.text.primary },
  streak: { ...Typography.h2, color: Colors.accent.gold },
  sectionLabel: { ...Typography.overline, color: Colors.text.secondary, textTransform: 'uppercase' },
  heroCard: {
    backgroundColor: Colors.bg.surface1,
    borderRadius: 20,
    padding: Spacing.lg,
    gap: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  overline: { ...Typography.overline, color: Colors.accent.teal, textTransform: 'uppercase' },
  cardTitle: { ...Typography.h3, color: Colors.text.primary },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  metaText: { ...Typography.bodySm, color: Colors.text.secondary },
  xpChip: {
    backgroundColor: Colors.bg.overlay,
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
    borderRadius: 999,
  },
  xpText: { ...Typography.bodySm, color: Colors.accent.gold },
  startButton: {
    backgroundColor: Colors.brand.coral,
    borderRadius: 16,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: Spacing.sm,
  },
  startLabel: { ...Typography.button, color: Colors.text.onAccent },
});
