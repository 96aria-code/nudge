import { useState, useRef, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Typography } from '../../constants/Typography';
import { Spacing, Radius } from '../../constants/Spacing';
import { useApp, XP_PER_LEVEL_CONST } from '../../context/AppContext';
import type { ColorPalette } from '../../constants/Colors';

// Deterministic mock users - same every render
const MOCK_USERS = [
  { id: 'm1',  name: 'Alex M.',    xp: 487, streak: 21 },
  { id: 'm2',  name: 'Sam K.',     xp: 412, streak: 15 },
  { id: 'm3',  name: 'Jordan L.',  xp: 385, streak: 18 },
  { id: 'm4',  name: 'Riley P.',   xp: 340, streak: 12 },
  { id: 'm5',  name: 'Morgan T.',  xp: 295, streak: 9  },
  { id: 'm6',  name: 'Casey B.',   xp: 270, streak: 14 },
  { id: 'm7',  name: 'Drew H.',    xp: 245, streak: 7  },
  { id: 'm8',  name: 'Avery W.',   xp: 220, streak: 11 },
  { id: 'm9',  name: 'Quinn N.',   xp: 198, streak: 5  },
  { id: 'm10', name: 'Parker O.',  xp: 185, streak: 8  },
  { id: 'm11', name: 'Taylor F.',  xp: 172, streak: 6  },
  { id: 'm12', name: 'Jesse C.',   xp: 160, streak: 4  },
  { id: 'm13', name: 'Blake S.',   xp: 148, streak: 3  },
  { id: 'm14', name: 'Reese D.',   xp: 135, streak: 10 },
  { id: 'm15', name: 'Skylar R.',  xp: 122, streak: 2  },
  { id: 'm16', name: 'Cameron J.', xp: 108, streak: 7  },
  { id: 'm17', name: 'Finley A.',  xp: 95,  streak: 3  },
  { id: 'm18', name: 'Dakota E.',  xp: 82,  streak: 5  },
  { id: 'm19', name: 'Sage I.',    xp: 68,  streak: 1  },
  { id: 'm20', name: 'Robin G.',   xp: 55,  streak: 2  },
];

const RANK_MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

function levelOf(xp: number) {
  return Math.floor(xp / XP_PER_LEVEL_CONST) + 1;
}

function buildAllTimeboard(userName: string, userXp: number, userStreak: number) {
  const you = { id: 'you', name: userName || 'You', xp: userXp, streak: userStreak };
  const all = [...MOCK_USERS, you].sort((a, b) => b.xp - a.xp);
  return all.map((u, i) => ({ ...u, rank: i + 1, isYou: u.id === 'you' }));
}

function buildLeagueboard(userName: string, userXp: number, userStreak: number) {
  const userLevel = levelOf(userXp);
  const you = { id: 'you', name: userName || 'You', xp: userXp, streak: userStreak };
  const league = MOCK_USERS.filter(u => Math.abs(levelOf(u.xp) - userLevel) <= 1);
  const all = [...league, you].sort((a, b) => b.xp - a.xp);
  return all.map((u, i) => ({ ...u, rank: i + 1, isYou: u.id === 'you' }));
}

type Tab = 'league' | 'alltime';

// Approximate heights for scroll-to-you calculation
const HEADER_H  = 260; // rank summary + tabs + desc
const ROW_H     = 76;  // row height + gap

export default function LeaderboardScreen() {
  const { xp, streak, level, userName, colors } = useApp();
  const [tab, setTab] = useState<Tab>('league');
  const scrollRef = useRef<ScrollView>(null);

  const leagueboard = buildLeagueboard(userName, xp, streak);
  const allTimeboard = buildAllTimeboard(userName, xp, streak).slice(0, 10);
  const data = tab === 'league' ? leagueboard : allTimeboard;

  const yourRankInLeague = leagueboard.find(u => u.isYou)?.rank ?? '-';
  const yourRankAllTime = buildAllTimeboard(userName, xp, streak).find(u => u.isYou)?.rank ?? '-';

  // On mount and when tab changes, animate scroll to the user's row
  useEffect(() => {
    const youIndex = data.findIndex(u => u.isYou);
    if (youIndex > 2) {
      const targetY = HEADER_H + youIndex * ROW_H - ROW_H; // show one row above "you"
      // Small delay so layout is complete
      const t = setTimeout(() => {
        scrollRef.current?.scrollTo({ y: targetY, animated: true });
      }, 500);
      return () => clearTimeout(t);
    }
  }, [tab]);

  const styles = useMemo(() => makeStyles(colors), [colors]);

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <Text style={styles.title}>Leaderboard</Text>

        {/* Your rank summary */}
        <View style={styles.rankSummary}>
          <View style={styles.rankItem}>
            <Text style={styles.rankNum}>#{yourRankAllTime}</Text>
            <Text style={styles.rankLabel}>Global rank</Text>
          </View>
          <View style={styles.rankDivider} />
          <View style={styles.rankItem}>
            <Text style={styles.rankNum}>#{yourRankInLeague}</Text>
            <Text style={styles.rankLabel}>In your league</Text>
          </View>
          <View style={styles.rankDivider} />
          <View style={styles.rankItem}>
            <Text style={styles.rankNum}>Lv {level}</Text>
            <Text style={styles.rankLabel}>Your level</Text>
          </View>
        </View>

        {/* Tab selector */}
        <View style={styles.tabRow}>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'league' && styles.tabBtnActive]}
            onPress={() => setTab('league')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabTxt, tab === 'league' && styles.tabTxtActive]}>
              ⚡ Your League
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabBtn, tab === 'alltime' && styles.tabBtnActive]}
            onPress={() => setTab('alltime')}
            activeOpacity={0.8}
          >
            <Text style={[styles.tabTxt, tab === 'alltime' && styles.tabTxtActive]}>
              🏆 Top 10
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <Text style={styles.desc}>
          {tab === 'league'
            ? `Level ${Math.max(1, level - 1)}–${level + 1} players · ranked by XP`
            : 'The top 10 across all levels'}
        </Text>

        {/* Entries */}
        {data.map((entry, idx) => {
          const medal = RANK_MEDALS[entry.rank];
          const isTop3 = entry.rank <= 3;
          return (
            <View
              key={entry.id}
              style={[styles.row, entry.isYou && styles.rowYou, idx === 0 && styles.rowFirst]}
            >
              {/* Rank */}
              <View style={styles.rankCol}>
                {medal ? (
                  <Text style={styles.medal}>{medal}</Text>
                ) : (
                  <Text style={[styles.rankTxt, isTop3 && styles.rankTxtTop]}>
                    #{entry.rank}
                  </Text>
                )}
              </View>

              {/* Avatar */}
              <View style={[styles.avatar, entry.isYou && styles.avatarYou]}>
                <Text style={styles.avatarTxt}>
                  {entry.isYou ? '🔥' : entry.name.charAt(0)}
                </Text>
              </View>

              {/* Info */}
              <View style={styles.info}>
                <Text style={[styles.name, entry.isYou && styles.nameYou]} numberOfLines={1}>
                  {entry.name}{entry.isYou ? ' (You)' : ''}
                </Text>
                <Text style={styles.meta}>
                  {entry.streak} 🔥 · Lv {levelOf(entry.xp)}
                </Text>
              </View>

              {/* XP */}
              <View style={styles.xpCol}>
                <Text style={[styles.xpNum, entry.isYou && styles.xpNumYou]}>
                  {entry.xp}
                </Text>
                <Text style={styles.xpLabel}>XP</Text>
              </View>
            </View>
          );
        })}

        <Text style={styles.footer}>
          🔒 Leaderboard refreshes daily · Play fair, play often
        </Text>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    safe: { flex: 1 },
    content: { padding: Spacing.screenPadding, gap: Spacing.md },
    title: { ...Typography.h1, color: c.text.primary, marginBottom: Spacing.sm },
    rankSummary: { flexDirection: 'row', backgroundColor: c.bg.surface1, borderRadius: Radius.card, borderWidth: 1, borderColor: c.border.default, paddingVertical: Spacing.lg, marginBottom: Spacing.sm },
    rankItem: { flex: 1, alignItems: 'center', gap: 4 },
    rankNum: { fontFamily: 'Sora_800ExtraBold', fontSize: 22, color: c.accent.gold },
    rankLabel: { ...Typography.bodySm, color: c.text.secondary },
    rankDivider: { width: 1, backgroundColor: c.border.default },
    tabRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.xs },
    tabBtn: { flex: 1, paddingVertical: Spacing.md, borderRadius: Radius.pill, backgroundColor: c.bg.surface1, borderWidth: 1, borderColor: c.border.default, alignItems: 'center' },
    tabBtnActive: { backgroundColor: c.brand.coralTint, borderColor: c.brand.coral },
    tabTxt: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
    tabTxtActive: { color: c.brand.coral },
    desc: { ...Typography.bodySm, color: c.text.tertiary, marginBottom: Spacing.xs },
    row: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.bg.surface1, borderRadius: Radius.card, padding: Spacing.lg, borderWidth: 1, borderColor: c.border.default, gap: Spacing.md },
    rowYou: { backgroundColor: c.brand.coralTint, borderColor: c.brand.coral },
    rowFirst: { borderColor: c.accent.gold + '88' },
    rankCol: { width: 36, alignItems: 'center' },
    medal: { fontSize: 24 },
    rankTxt: { ...Typography.body, color: c.text.tertiary, fontFamily: 'Inter_600SemiBold' },
    rankTxtTop: { color: c.accent.gold },
    avatar: { width: 40, height: 40, borderRadius: 20, backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center' },
    avatarYou: { backgroundColor: c.brand.coral + '33', borderWidth: 1.5, borderColor: c.brand.coral },
    avatarTxt: { fontFamily: 'Sora_600SemiBold', fontSize: 16, color: c.text.primary },
    info: { flex: 1 },
    name: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    nameYou: { color: c.brand.coral },
    meta: { ...Typography.bodySm, color: c.text.tertiary, marginTop: 2 },
    xpCol: { alignItems: 'flex-end' },
    xpNum: { fontFamily: 'Sora_600SemiBold', fontSize: 18, color: c.text.primary },
    xpNumYou: { color: c.accent.gold },
    xpLabel: { ...Typography.bodySm, color: c.text.tertiary },
    footer: { ...Typography.bodySm, color: c.text.tertiary, textAlign: 'center', marginTop: Spacing.md },
  });
}
