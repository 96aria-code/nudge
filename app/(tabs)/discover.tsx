import { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { Spacing, Radius } from '../../constants/Spacing';
import { CHALLENGES, CATEGORY_ICONS } from '../../constants/challenges';
import type { Category, Pace, Challenge } from '../../constants/challenges';
import { ChallengeDetail } from '../../components/ChallengeDetail';
import { CompletionModal } from '../../components/CompletionModal';
import { useApp } from '../../context/AppContext';

const CATEGORIES: Category[] = ['Social', 'Creative', 'Physical', 'Mindfulness', 'Learning', 'Adventure'];
const PACES: Pace[] = ['Gentle', 'Bold'];

const PACE_COLORS: Record<Pace, { bg: string; text: string }> = {
  Gentle: { bg: Colors.accent.tealTint, text: Colors.accent.teal },
  Bold:   { bg: Colors.brand.coralTint, text: Colors.brand.coral },
};

export default function DiscoverScreen() {
  const { completeChallenge, uncompleteChallenge, isCompleted } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<Category | null>(null);
  const [paceFilter, setPaceFilter] = useState<Pace | null>(null);
  const [selected, setSelected] = useState<Challenge | null>(null);
  const [completedChallenge, setCompletedChallenge] = useState<Challenge | null>(null);
  const [showCompletion, setShowCompletion] = useState(false);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();
    return CHALLENGES.filter(c => {
      if (categoryFilter && c.category !== categoryFilter) return false;
      if (paceFilter && c.pace !== paceFilter) return false;
      if (q && !c.title.toLowerCase().includes(q) && !c.category.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [categoryFilter, paceFilter, search]);

  function handleComplete(challenge: Challenge) {
    completeChallenge(challenge.id, challenge.xp);
    setSelected(null);
    setCompletedChallenge(challenge);
    setShowCompletion(true);
  }

  function handleUndo(challenge: Challenge) {
    uncompleteChallenge(challenge.id, challenge.xp);
    setSelected(null);
  }

  function toggleCategory(cat: Category) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCategoryFilter(prev => prev === cat ? null : cat);
  }

  function togglePace(pace: Pace) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setPaceFilter(prev => prev === pace ? null : pace);
  }

  function clearAll() {
    setCategoryFilter(null);
    setPaceFilter(null);
    setSearch('');
  }

  const hasActiveFilter = !!(categoryFilter || paceFilter || search);

  function renderItem({ item }: { item: Challenge }) {
    const done = isCompleted(item.id);
    const paceStyle = PACE_COLORS[item.pace];

    return (
      <TouchableOpacity
        style={[styles.card, done && styles.cardDone]}
        onPress={() => setSelected(item)}
        activeOpacity={0.85}
      >
        {/* Emoji box */}
        <View style={styles.cardEmoji}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </View>

        {/* Content */}
        <View style={styles.cardBody}>
          <View style={styles.cardTopRow}>
            <Text style={styles.categoryLabel}>{item.category.toUpperCase()}</Text>
            <View style={[styles.paceChip, { backgroundColor: paceStyle.bg }]}>
              <Text style={[styles.paceTxt, { color: paceStyle.text }]}>{item.pace}</Text>
            </View>
          </View>
          <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.metaTxt}>⏱ {item.durationMin} min</Text>
            <Text style={styles.metaDot}>·</Text>
            <Text style={styles.xpTxt}>⭐ {item.xp} XP</Text>
          </View>
        </View>

        {/* Done badge */}
        {done && (
          <View style={styles.doneIndicator}>
            <Text style={styles.doneTxt}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  }

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.count}>{filtered.length} challenges</Text>
      </View>

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          style={styles.searchInput}
          placeholder="Search challenges..."
          placeholderTextColor={Colors.text.tertiary}
          value={search}
          onChangeText={setSearch}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearBtn}>
            <Text style={styles.clearTxt}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/*
        Wrapper View owns the vertical padding — a horizontal ScrollView's
        frame height is determined by its tallest child only, so
        contentContainerStyle.paddingVertical ends up inside the clip area
        and cuts off the bottom of text like "Social". Moving the padding to
        a plain View forces the layout engine to allocate the space correctly.
      */}
      <View style={styles.chipScrollWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {CATEGORIES.map(cat => {
            const active = categoryFilter === cat;
            return (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => toggleCategory(cat)}
                activeOpacity={0.8}
              >
                <Text style={styles.chipEmoji}>{CATEGORY_ICONS[cat]}</Text>
                <Text style={[styles.chipTxt, active && styles.chipTxtActive]}>{cat}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Pace + clear filters */}
      <View style={styles.paceRow}>
        {PACES.map(pace => {
          const active = paceFilter === pace;
          const c = PACE_COLORS[pace];
          return (
            <TouchableOpacity
              key={pace}
              style={[styles.paceBtn, active && { backgroundColor: c.bg, borderColor: c.text }]}
              onPress={() => togglePace(pace)}
              activeOpacity={0.8}
            >
              <Text style={[styles.paceBtnTxt, active && { color: c.text }]}>
                {pace === 'Gentle' ? '🌿' : '⚡'} {pace}
              </Text>
            </TouchableOpacity>
          );
        })}

        {hasActiveFilter && (
          <TouchableOpacity style={styles.clearFilters} onPress={clearAll} activeOpacity={0.8}>
            <Text style={styles.clearFiltersTxt}>✕ Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Challenge list */}
      <FlatList
        data={filtered}
        keyExtractor={c => c.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyEmoji}>🔍</Text>
            <Text style={styles.emptyTxt}>No challenges match</Text>
            <TouchableOpacity onPress={clearAll}>
              <Text style={styles.emptyLink}>Clear all filters</Text>
            </TouchableOpacity>
          </View>
        }
      />

      <ChallengeDetail
        challenge={selected}
        onClose={() => setSelected(null)}
        onComplete={handleComplete}
        onUndo={handleUndo}
      />

      <CompletionModal
        visible={showCompletion}
        challenge={completedChallenge}
        onClose={() => setShowCompletion(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg.canvas },

  header: {
    paddingHorizontal: Spacing.screenPadding,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing.sm,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
  },
  title: { ...Typography.h1, color: Colors.text.primary },
  count: { ...Typography.bodySm, color: Colors.text.tertiary },

  // Search
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.sm,
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    paddingHorizontal: Spacing.md,
    height: 44,
  },
  searchIcon: { fontSize: 15, marginRight: Spacing.sm },
  searchInput: {
    flex: 1,
    ...Typography.body,
    color: Colors.text.primary,
    height: '100%',
    paddingVertical: 0,     // prevent extra vertical offset on Android
  },
  clearBtn: { padding: Spacing.xs },
  clearTxt: { ...Typography.bodySm, color: Colors.text.tertiary },

  // Outer View — its paddingVertical is reliable; ScrollView's paddingVertical is not
  chipScrollWrapper: {
    paddingVertical: 10,
    minHeight: 56,            // chip(36) + padding(10+10) — prevents 0-height first render
  },
  chipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.screenPadding,
    gap: Spacing.sm,
    // NO paddingVertical here — it lives on chipScrollWrapper instead
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: Spacing.md,
    paddingTop: 9,          // explicit top/bottom avoids lineHeight clipping
    paddingBottom: 9,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surface1,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  chipActive: {
    backgroundColor: Colors.brand.coralTint,
    borderColor: Colors.brand.coral,
  },
  chipEmoji: { fontSize: 14 },
  chipTxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    color: Colors.text.secondary,
    // Explicit lineHeight so tall descenders aren't clipped by paddingBottom
    lineHeight: 18,
  },
  chipTxtActive: { color: Colors.brand.coral },

  // Pace filter
  paceRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingHorizontal: Spacing.screenPadding,
    marginBottom: Spacing.sm,
    alignItems: 'center',
  },
  paceBtn: {
    paddingHorizontal: Spacing.md,
    paddingTop: 8,
    paddingBottom: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.surface1,
    borderWidth: 1,
    borderColor: Colors.border.default,
  },
  paceBtnTxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 13,
    lineHeight: 18,
    color: Colors.text.secondary,
  },
  clearFilters: {
    marginLeft: 'auto' as any,
    paddingHorizontal: Spacing.md,
    paddingVertical: 8,
    borderRadius: Radius.pill,
    backgroundColor: Colors.bg.overlay,
  },
  clearFiltersTxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
    color: Colors.text.tertiary,
  },

  // Challenge list
  list: { paddingHorizontal: Spacing.screenPadding, paddingBottom: Spacing.xxl },
  separator: { height: Spacing.sm },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.bg.surface1,
    borderRadius: Radius.card,
    borderWidth: 1,
    borderColor: Colors.border.default,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  cardDone: {
    opacity: 0.6,
    borderColor: Colors.semantic.success + '55',
  },
  cardEmoji: {
    width: 46,
    height: 46,
    borderRadius: 13,
    backgroundColor: Colors.bg.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  emoji: { fontSize: 22 },
  cardBody: { flex: 1, gap: 3 },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  categoryLabel: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 9,
    lineHeight: 12,
    letterSpacing: 0.8,
    color: Colors.text.tertiary,
  },
  paceChip: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: Radius.pill,
  },
  paceTxt: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 10,
    lineHeight: 13,
  },
  cardTitle: {
    fontFamily: 'Inter_600SemiBold',
    fontSize: 14,
    lineHeight: 20,
    color: Colors.text.primary,
  },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  metaTxt: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 15, color: Colors.text.tertiary },
  metaDot: { fontSize: 11, color: Colors.text.tertiary },
  xpTxt: { fontFamily: 'Inter_400Regular', fontSize: 11, lineHeight: 15, color: Colors.accent.gold },
  doneIndicator: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: Colors.semantic.success + '22',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  doneTxt: { color: Colors.semantic.success, fontFamily: 'Inter_600SemiBold', fontSize: 14 },

  // Empty
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.md },
  emptyEmoji: { fontSize: 44 },
  emptyTxt: { ...Typography.body, color: Colors.text.secondary },
  emptyLink: { ...Typography.body, color: Colors.brand.coral, fontFamily: 'Inter_600SemiBold' },
});
