import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography } from '../../constants/Typography';
import { Spacing, Radius } from '../../constants/Spacing';
import { CHALLENGES, CATEGORY_ICONS } from '../../constants/challenges';
import type { Category } from '../../constants/challenges';
import { useApp, XP_PER_LEVEL_CONST } from '../../context/AppContext';
import type { ColorPalette } from '../../constants/Colors';

const CATEGORIES: Category[] = ['Social', 'Creative', 'Physical', 'Mindfulness', 'Learning', 'Adventure'];

const BADGES = [
  { emoji: '🌱', label: 'First Nudge',     condition: (done: number) => done >= 1 },
  { emoji: '🔥', label: '3-Day Streak',    condition: (_: number, streak: number) => streak >= 3 },
  { emoji: '🌍', label: 'Explorer',        condition: (done: number) => done >= 5 },
  { emoji: '💬', label: 'Social Butterfly', condition: (done: number, _: number, catDone: Record<string, number>) => catDone['Social'] >= 3 },
  { emoji: '🎨', label: 'Creative Soul',   condition: (done: number, _: number, catDone: Record<string, number>) => catDone['Creative'] >= 3 },
  { emoji: '⚡', label: 'Go Getter',       condition: (done: number, _: number, catDone: Record<string, number>) => catDone['Physical'] >= 3 },
  { emoji: '🏆', label: 'Level 5',         condition: (done: number, _: number, _2: Record<string, number>, level: number) => level >= 5 },
  { emoji: '💎', label: '30-Day Streak',   condition: (_: number, streak: number) => streak >= 30 },
];

type GridCell =
  | { pad: true }
  | { pad: false; day: number; dateStr: string; active: boolean; full: boolean; isToday: boolean; isFuture: boolean };

function buildMonthGrid(completionDates: string[], fullCompletionDates: string[]) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayDay = now.getDate();
  const todayISO = now.toISOString().slice(0, 10);
  const completionSet = new Set(completionDates);
  const fullSet = new Set(fullCompletionDates);
  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;

  // Mon=0 … Sun=6 for the 1st of this month
  const firstDow = (new Date(year, month, 1).getDay() + 6) % 7;

  const cells: GridCell[] = [];
  for (let i = 0; i < firstDow; i++) cells.push({ pad: true });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${monthPrefix}-${String(d).padStart(2, '0')}`;
    const isFuture = d > todayDay;
    cells.push({
      pad: false, day: d, dateStr,
      active: !isFuture && completionSet.has(dateStr),
      full:   !isFuture && fullSet.has(dateStr),
      isToday: dateStr === todayISO,
      isFuture,
    });
  }
  while (cells.length % 7 !== 0) cells.push({ pad: true });

  const weeks: GridCell[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));

  const activeDays = completionDates.filter(d => d.startsWith(monthPrefix)).length;
  const fullDays   = fullCompletionDates.filter(d => d.startsWith(monthPrefix)).length;
  const monthName  = now.toLocaleString('default', { month: 'long' });

  return { weeks, daysInMonth, activeDays, fullDays, monthName, year };
}

const DAY_LABELS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

const HISTORY_PAGE = 10;

export default function ProgressScreen() {
  const { xp, streak, level, completedIds, completionDates, fullCompletionDates, colors } = useApp();
  const xpInLevel = xp % XP_PER_LEVEL_CONST;
  const xpPct = xpInLevel / XP_PER_LEVEL_CONST;
  const [historyPage, setHistoryPage] = useState(1);
  const styles = useMemo(() => makeStyles(colors), [colors]);

  // Build completed challenge history (most recent first)
  const completedChallenges = [...completedIds]
    .reverse()
    .map(id => CHALLENGES.find(c => c.id === id))
    .filter(Boolean) as typeof CHALLENGES;

  const catDone: Record<string, number> = {};
  CATEGORIES.forEach(cat => {
    catDone[cat] = CHALLENGES.filter(c => c.category === cat && completedIds.includes(c.id)).length;
  });

  const catCounts = CATEGORIES.map(cat => {
    const total = CHALLENGES.filter(c => c.category === cat).length;
    return { cat, total, done: catDone[cat] };
  });

  const { weeks, daysInMonth, activeDays, fullDays, monthName, year } =
    buildMonthGrid(completionDates, fullCompletionDates);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Progress</Text>

        {/* XP / Level card */}
        <View style={styles.levelCard}>
          <View style={styles.levelRow}>
            <View>
              <Text style={styles.levelNum}>Level {level}</Text>
              <Text style={styles.levelSub}>{xpInLevel} / {XP_PER_LEVEL_CONST} XP to next level</Text>
            </View>
            <Text style={styles.xpBig}>{xp}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { width: `${xpPct * 100}%` }]} />
          </View>
        </View>

        {/* Stat row */}
        <View style={styles.statRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{streak}</Text>
            <Text style={styles.statEmoji}>🔥</Text>
            <Text style={styles.statLabel}>Day Streak</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{completedIds.length}</Text>
            <Text style={styles.statEmoji}>✓</Text>
            <Text style={styles.statLabel}>Completed</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{xp}</Text>
            <Text style={styles.statEmoji}>⭐</Text>
            <Text style={styles.statLabel}>Total XP</Text>
          </View>
        </View>

        {/* Monthly consistency heatmap */}
        <Text style={styles.sectionLabel}>{monthName.toUpperCase()} {year} CONSISTENCY</Text>
        <View style={styles.heatmapCard}>
          <View style={styles.heatmapHeader}>
            <Text style={styles.heatmapStat}>{activeDays} / {daysInMonth} days active</Text>
            <Text style={styles.heatmapPct}>{Math.round((activeDays / daysInMonth) * 100)}%</Text>
          </View>

          {/* Day-of-week column labels — same flex layout as rows */}
          <View style={styles.heatmapRow}>
            {DAY_LABELS.map((d, i) => (
              <Text key={i} style={styles.dowLabel}>{d}</Text>
            ))}
          </View>

          {/* One row per week */}
          {weeks.map((week, wi) => (
            <View key={wi} style={styles.heatmapRow}>
              {week.map((cell, ci) => {
                if (cell.pad) {
                  return <View key={ci} style={styles.heatCell} />;
                }
                return (
                  <View
                    key={ci}
                    style={[
                      styles.heatCell,
                      cell.active   && styles.heatCellActive,
                      cell.isToday  && styles.heatCellToday,
                      cell.full     && styles.heatCellFull,   // full border always wins
                      cell.isFuture && styles.heatCellFuture,
                    ]}
                  >
                    <Text style={[
                      styles.heatCellTxt,
                      cell.active  && styles.heatCellTxtActive,
                      cell.full    && styles.heatCellTxtFull,
                      cell.isFuture && styles.heatCellTxtFuture,
                      cell.isToday  && !cell.active && styles.heatCellTxtToday,
                    ]}>
                      {cell.day}
                    </Text>
                  </View>
                );
              })}
            </View>
          ))}

          {/* Legend */}
          <View style={styles.heatmapLegendRow}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.brand.coral }]} />
              <Text style={styles.legendTxt}>Some challenges</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.accent.gold }]} />
              <Text style={styles.legendTxt}>All 3 done ⭐</Text>
            </View>
          </View>

          {fullDays > 0 && (
            <Text style={styles.heatmapGold}>⭐ {fullDays} perfect day{fullDays === 1 ? '' : 's'} this month!</Text>
          )}
        </View>

        {/* Category breakdown */}
        <Text style={styles.sectionLabel}>CATEGORIES EXPLORED</Text>
        <View style={styles.catList}>
          {catCounts.map(({ cat, total, done }) => (
            <View key={cat} style={styles.catRow}>
              <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
              <View style={styles.catInfo}>
                <View style={styles.catHeader}>
                  <Text style={styles.catName}>{cat}</Text>
                  <Text style={styles.catCount}>{done}/{total}</Text>
                </View>
                <View style={styles.catBarTrack}>
                  <View style={[styles.catBarFill, { width: total > 0 ? `${(done / total) * 100}%` : '0%' }]} />
                </View>
              </View>
            </View>
          ))}
        </View>

        {/* Badges */}
        <Text style={styles.sectionLabel}>BADGES</Text>
        <View style={styles.badgeGrid}>
          {BADGES.map(b => {
            const unlocked = b.condition(completedIds.length, streak, catDone as Record<string, number>, level);
            return (
              <View key={b.label} style={[styles.badge, !unlocked && styles.badgeLocked]}>
                <Text style={styles.badgeEmoji}>{b.emoji}</Text>
                <Text style={styles.badgeLabel} numberOfLines={2}>{b.label}</Text>
              </View>
            );
          })}
        </View>

        {/* Completed challenges history */}
        <View style={styles.sectionDivider} />
        <Text style={styles.sectionLabel}>COMPLETED CHALLENGES</Text>
        {completedChallenges.length === 0 ? (
          <View style={styles.emptyHistory}>
            <Text style={styles.emptyEmoji}>🌱</Text>
            <Text style={styles.emptyTxt}>No challenges completed yet</Text>
            <Text style={styles.emptySub}>Head to Today and complete your first nudge!</Text>
          </View>
        ) : (
          <>
            {completedChallenges.slice(0, historyPage * HISTORY_PAGE).map((c, idx) => (
              <View key={c.id + idx} style={styles.historyRow}>
                <View style={styles.historyEmoji}>
                  <Text style={styles.historyEmojiTxt}>{c.emoji}</Text>
                </View>
                <View style={styles.historyBody}>
                  <Text style={styles.historyTitle} numberOfLines={1}>{c.title}</Text>
                  <View style={styles.historyMeta}>
                    <Text style={styles.historyCat}>{CATEGORY_ICONS[c.category]} {c.category}</Text>
                    <Text style={styles.historyXp}>+{c.xp} XP</Text>
                  </View>
                </View>
                <View style={styles.historyCheck}>
                  <Text style={styles.historyCheckTxt}>✓</Text>
                </View>
              </View>
            ))}

            {completedChallenges.length > historyPage * HISTORY_PAGE && (
              <TouchableOpacity
                style={styles.loadMoreBtn}
                onPress={() => setHistoryPage(p => p + 1)}
                activeOpacity={0.8}
              >
                <Text style={styles.loadMoreTxt}>
                  Show more ({completedChallenges.length - historyPage * HISTORY_PAGE} remaining)
                </Text>
              </TouchableOpacity>
            )}
          </>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    safe: { flex: 1 },
    content: { padding: Spacing.screenPadding, gap: Spacing.lg },
    title: { ...Typography.h1, color: c.text.primary },
    levelCard: { backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.xl, borderWidth: 1, borderColor: c.border.default, gap: Spacing.md },
    levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    levelNum: { fontFamily: 'Sora_800ExtraBold', fontSize: 28, color: c.text.primary },
    levelSub: { ...Typography.bodySm, color: c.text.secondary, marginTop: 2 },
    xpBig: { fontFamily: 'Sora_800ExtraBold', fontSize: 40, color: c.accent.gold },
    barTrack: { height: 10, backgroundColor: c.bg.overlay, borderRadius: Radius.pill, overflow: 'hidden' },
    barFill: { height: '100%', backgroundColor: c.brand.coral, borderRadius: Radius.pill },
    statRow: { flexDirection: 'row', gap: Spacing.md },
    statCard: { flex: 1, backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.lg, alignItems: 'center', gap: 2, borderWidth: 1, borderColor: c.border.default },
    statNum: { fontFamily: 'Sora_800ExtraBold', fontSize: 28, color: c.text.primary },
    statEmoji: { fontSize: 18 },
    statLabel: { ...Typography.bodySm, color: c.text.secondary },
    sectionLabel: { ...Typography.overline, color: c.text.secondary, textTransform: 'uppercase' },

    heatmapCard: { backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.lg, borderWidth: 1, borderColor: c.border.default, gap: 4 },
    heatmapHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.xs },
    heatmapStat: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    heatmapPct: { ...Typography.bodySm, color: c.accent.teal, fontFamily: 'Inter_600SemiBold' },
    heatmapRow: { flexDirection: 'row', gap: 3 },
    dowLabel: { flex: 1, textAlign: 'center', ...Typography.bodySm, color: c.text.tertiary, fontSize: 10, paddingVertical: 2 },
    heatCell: { flex: 1, aspectRatio: 1, borderRadius: 5, backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center' },
    heatCellActive: { backgroundColor: c.brand.coral },
    heatCellFull: { backgroundColor: c.accent.gold, borderWidth: 2, borderColor: '#FFFFFF99' },
    heatCellToday: { borderWidth: 2, borderColor: c.brand.coral },
    heatCellFuture: { backgroundColor: 'transparent' },
    heatCellTxt: { fontSize: 8, fontFamily: 'Inter_600SemiBold', color: c.text.tertiary },
    heatCellTxtActive: { color: '#FFFFFF' },
    heatCellTxtFull: { color: c.text.onAccent },
    heatCellTxtFuture: { color: c.border.default },
    heatCellTxtToday: { color: c.brand.coral },
    heatmapLegendRow: { flexDirection: 'row', gap: Spacing.lg, justifyContent: 'center', marginTop: Spacing.sm },
    legendItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    legendDot: { width: 10, height: 10, borderRadius: 5 },
    legendTxt: { ...Typography.bodySm, color: c.text.tertiary, fontSize: 10 },
    heatmapGold: { ...Typography.bodySm, color: c.accent.gold, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },

    catList: { gap: Spacing.md },
    catRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
    catIcon: { fontSize: 24, width: 32, textAlign: 'center' },
    catInfo: { flex: 1, gap: 4 },
    catHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    catName: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    catCount: { ...Typography.body, color: c.text.tertiary },
    catBarTrack: { height: 6, backgroundColor: c.bg.overlay, borderRadius: Radius.pill, overflow: 'hidden' },
    catBarFill: { height: '100%', backgroundColor: c.accent.teal, borderRadius: Radius.pill },

    badgeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.md },
    badge: { width: '21%', aspectRatio: 1, backgroundColor: c.bg.surface1, borderRadius: Radius.card, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border.default, padding: Spacing.sm, gap: 2, minWidth: 74 },
    badgeLocked: { opacity: 0.35 },
    badgeEmoji: { fontSize: 28 },
    badgeLabel: { ...Typography.bodySm, color: c.text.secondary, textAlign: 'center', fontSize: 9 },

    emptyHistory: { backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.xl, alignItems: 'center', gap: Spacing.sm, borderWidth: 1, borderColor: c.border.default },
    emptyEmoji: { fontSize: 36 },
    emptyTxt: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    emptySub: { ...Typography.bodySm, color: c.text.secondary, textAlign: 'center' },

    historyRow: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.md, borderWidth: 1, borderColor: c.border.default },
    historyEmoji: { width: 42, height: 42, borderRadius: 11, backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    historyEmojiTxt: { fontSize: 20 },
    historyBody: { flex: 1, gap: 3 },
    historyTitle: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    historyMeta: { flexDirection: 'row', gap: Spacing.sm, alignItems: 'center' },
    historyCat: { ...Typography.bodySm, color: c.text.tertiary },
    historyXp: { ...Typography.bodySm, color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
    historyCheck: { width: 28, height: 28, borderRadius: 14, backgroundColor: c.semantic.success, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    historyCheckTxt: { color: '#FFFFFF', fontFamily: 'Inter_600SemiBold', fontSize: 13 },

    loadMoreBtn: { alignItems: 'center', paddingVertical: Spacing.md, borderRadius: Radius.card, borderWidth: 1, borderColor: c.border.default, backgroundColor: c.bg.surface1 },
    loadMoreTxt: { ...Typography.bodySm, color: c.brand.coral, fontFamily: 'Inter_600SemiBold' },
    sectionDivider: { height: 1, backgroundColor: c.border.default, marginVertical: Spacing.md },
  });
}
