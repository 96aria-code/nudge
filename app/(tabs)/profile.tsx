import { useState, useRef, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Switch, Modal, TextInput, Image, Platform, Dimensions, Alert, Appearance,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import type { ColorPalette } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { Spacing, Radius } from '../../constants/Spacing';
import { useApp, XP_PER_LEVEL_CONST, STREAK_GOAL_XP, NEXT_STREAK_GOAL, STREAK_GOAL_DURATIONS, type StreakGoal } from '../../context/AppContext';
import { requestAndScheduleNudge, cancelNudgeNotifications } from '../../utils/notifications';
import { DevTools } from '../../components/DevTools';
import { LevelUpModal } from '../../components/LevelUpModal';
import { CompletionModal } from '../../components/CompletionModal';
import { CHALLENGES } from '../../constants/challenges';
import type { Category } from '../../constants/challenges';

const { width } = Dimensions.get('window');

const INTERESTS: { cat: Category; emoji: string }[] = [
  { cat: 'Social',      emoji: '💬' },
  { cat: 'Creative',    emoji: '🎨' },
  { cat: 'Physical',    emoji: '⚡' },
  { cat: 'Mindfulness', emoji: '🌿' },
  { cat: 'Learning',    emoji: '🎓' },
  { cat: 'Adventure',   emoji: '🗺️' },
];

const AVATAR_EMOJIS = [
  '🦊','🦁','🐼','🐸','🦋','🐺','🦅','🐬',
  '🚀','⚡','🔥','💎','🎯','🏆','🎸','🎨',
  '🌊','🌿','🌙','⭐','🍕','🎮','🧠','✨',
];

function pad(n: number) { return n.toString().padStart(2, '0'); }

function xAlert(title: string, message?: string) {
  if (Platform.OS === 'web') {
    window.alert(message ? `${title}\n\n${message}` : title);
  } else {
    Alert.alert(title, message);
  }
}

export default function ProfileScreen() {
  const {
    xp, streak, level, completedIds,
    notificationsEnabled, notificationHour, notificationMinute,
    setNotificationsEnabled, setNotificationTime,
    userName, userEmail, authProvider, userInterests,
    profilePhoto, setProfilePhoto, updateProfile,
    avatarEmoji, setAvatarEmoji,
    theme, setTheme, colors,
    streakGoal, setStreakGoal,
  } = useApp();
  const xpInLevel = xp % XP_PER_LEVEL_CONST;

  // Time picker
  const [showTimePicker, setShowTimePicker]   = useState(false);
  const [pickerHour, setPickerHour]           = useState(notificationHour);
  const [pickerMinute, setPickerMinute]       = useState(notificationMinute);

  // Edit profile
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName]               = useState(userName);
  const [editSelected, setEditSelected]       = useState<Set<Category>>(new Set(userInterests));
  const [editAll, setEditAll]                 = useState(userInterests.length === 0);

  // Avatar picker
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);

  // Appearance
  const [showAppearance, setShowAppearance] = useState(false);
  // Streak goal picker
  const [showGoalPicker, setShowGoalPicker] = useState(false);

  // Dev tools (tap version 5×)
  const [showDevTools, setShowDevTools]   = useState(false);
  const [showLevelUp, setShowLevelUp]     = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const versionTapCount = useRef(0);
  const versionTapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleVersionTap() {
    versionTapCount.current += 1;
    if (versionTapTimer.current) clearTimeout(versionTapTimer.current);
    versionTapTimer.current = setTimeout(() => { versionTapCount.current = 0; }, 1500);
    if (versionTapCount.current >= 5) {
      versionTapCount.current = 0;
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      setShowDevTools(true);
    }
  }

  // Edit profile
  function openEditProfile() {
    setEditName(userName);
    setEditSelected(new Set(userInterests));
    setEditAll(userInterests.length === 0);
    setShowEditProfile(true);
  }
  function toggleEditInterest(cat: Category) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setEditAll(false);
    setEditSelected(prev => {
      const copy = new Set(prev);
      copy.has(cat) ? copy.delete(cat) : copy.add(cat);
      return copy;
    });
  }
  function saveProfile() {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    updateProfile(editName || userName, editAll ? [] : Array.from(editSelected));
    setShowEditProfile(false);
  }

  // Avatar / photo
  async function pickPhoto() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { xAlert('Permission needed', 'Allow photo access in Settings.'); return; }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!result.canceled && result.assets[0]) {
      setProfilePhoto(result.assets[0].uri);
      setShowAvatarPicker(false);
    }
  }
  async function takePhoto() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') { xAlert('Permission needed', 'Allow camera access in Settings.'); return; }
    const result = await ImagePicker.launchCameraAsync({ allowsEditing: true, aspect: [1, 1], quality: 0.8 });
    if (!result.canceled && result.assets[0]) {
      setProfilePhoto(result.assets[0].uri);
      setShowAvatarPicker(false);
    }
  }
  function selectEmoji(emoji: string) {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setAvatarEmoji(emoji);
    setShowAvatarPicker(false);
  }

  // Notifications
  async function handleNotificationsToggle() {
    if (notificationsEnabled) {
      await cancelNudgeNotifications();
      setNotificationsEnabled(false);
    } else {
      const granted = await requestAndScheduleNudge(notificationHour, notificationMinute);
      if (granted) setNotificationsEnabled(true);
      else xAlert('Permission needed', 'Enable notifications in your device Settings.');
    }
  }
  async function saveTime() {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setNotificationTime(pickerHour, pickerMinute);
    setShowTimePicker(false);
    if (notificationsEnabled) await requestAndScheduleNudge(pickerHour, pickerMinute);
  }
  function adjustHour(d: number)   { setPickerHour(h => (h + d + 24) % 24); }
  function adjustMinute(d: number) { setPickerMinute(m => (m + d + 60) % 60); }

  function applyTheme(t: 'system' | 'dark' | 'light') {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setTheme(t);
    Appearance.setColorScheme(t === 'system' ? null : t);
    setShowAppearance(false);
  }

  const styles = useMemo(() => makeStyles(colors), [colors]);
  const interestLabel = userInterests.length === 0 ? 'All categories' : userInterests.join(', ');

  function renderAvatar() {
    if (profilePhoto) return <Image source={{ uri: profilePhoto }} style={styles.avatarImg} />;
    if (avatarEmoji)  return <View style={styles.avatar}><Text style={styles.avatarEmojiLg}>{avatarEmoji}</Text></View>;
    return (
      <View style={styles.avatar}>
        <Text style={styles.avatarInitial}>{userName ? userName.charAt(0).toUpperCase() : '🔥'}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.bg.canvas }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* Avatar */}
        <View style={styles.avatarSection}>
          <TouchableOpacity onPress={() => setShowAvatarPicker(true)} activeOpacity={0.8} style={styles.avatarWrap}>
            {renderAvatar()}
            <View style={styles.cameraTag}><Text style={styles.cameraIcon}>✏️</Text></View>
          </TouchableOpacity>

          <Text style={styles.name}>{userName || 'Explorer'}</Text>
          <View style={styles.levelBadge}>
            <Text style={styles.levelTxt}>Level {level} · {xpInLevel}/{XP_PER_LEVEL_CONST} XP</Text>
          </View>
          {userInterests.length > 0 && <Text style={styles.interestsTxt}>🎯 {interestLabel}</Text>}
          {authProvider && (
            <View style={styles.authBadge}>
              <Text style={styles.authBadgeTxt}>
                {authProvider === 'google' && '🔵 Connected with Google'}
                {authProvider === 'apple'  && ' Connected with Apple'}
                {authProvider === 'manual' && '👤 Username account'}
              </Text>
              {userEmail ? <Text style={styles.authEmailTxt}>{userEmail}</Text> : null}
            </View>
          )}
          <TouchableOpacity style={styles.editProfileBtn} onPress={openEditProfile} activeOpacity={0.8}>
            <Text style={styles.editProfileTxt}>✏️  Edit name & interests</Text>
          </TouchableOpacity>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}><Text style={styles.statNum}>{completedIds.length}</Text><Text style={styles.statLabel}>Done</Text></View>
          <View style={styles.divider} />
          <View style={styles.statBox}><Text style={styles.statNum}>{streak} 🔥</Text><Text style={styles.statLabel}>Streak</Text></View>
          <View style={styles.divider} />
          <View style={styles.statBox}><Text style={styles.statNum}>{xp} ⭐</Text><Text style={styles.statLabel}>XP</Text></View>
        </View>

        {/* Settings */}
        <Text style={styles.sectionLabel}>SETTINGS</Text>
        <View style={styles.settingsList}>
          <View style={styles.settingRow}>
            <Text style={styles.settingIcon}>🔔</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Daily Nudge</Text>
              <Text style={styles.settingSub}>{notificationsEnabled ? `Reminder at ${pad(notificationHour)}:${pad(notificationMinute)}` : 'Off'}</Text>
            </View>
            <Switch value={notificationsEnabled} onValueChange={handleNotificationsToggle}
              trackColor={{ false: colors.bg.overlay, true: colors.brand.coral }} thumbColor={colors.text.primary} />
          </View>
          {notificationsEnabled && (<>
            <View style={styles.settingBorder} />
            <TouchableOpacity style={styles.settingRow} onPress={() => { setPickerHour(notificationHour); setPickerMinute(notificationMinute); setShowTimePicker(true); }} activeOpacity={0.7}>
              <Text style={styles.settingIcon}>⏰</Text>
              <View style={{ flex: 1 }}><Text style={styles.settingLabel}>Reminder time</Text><Text style={styles.settingSub}>{pad(notificationHour)}:{pad(notificationMinute)} every day</Text></View>
              <Text style={styles.chevron}>›</Text>
            </TouchableOpacity>
          </>)}
          <View style={styles.settingBorder} />
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7} onPress={() => setShowAppearance(true)}>
            <Text style={styles.settingIcon}>{theme === 'light' ? '☀️' : theme === 'system' ? '🔆' : '🌙'}</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Appearance</Text>
              <Text style={styles.settingSub}>{theme === 'light' ? 'Light mode' : theme === 'system' ? 'System default' : 'Dark mode'}</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.settingBorder} />
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7} onPress={() => setShowGoalPicker(true)}>
            <Text style={styles.settingIcon}>🔥</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.settingLabel}>Streak Goal</Text>
              <Text style={styles.settingSub}>{streak}/{streakGoal} days · +{STREAK_GOAL_XP[streakGoal]} XP reward</Text>
            </View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.settingBorder} />
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <Text style={styles.settingIcon}>📤</Text>
            <View style={{ flex: 1 }}><Text style={styles.settingLabel}>Share NudgeGo</Text><Text style={styles.settingSub}>Invite a friend</Text></View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
          <View style={styles.settingBorder} />
          <TouchableOpacity style={styles.settingRow} activeOpacity={0.7}>
            <Text style={styles.settingIcon}>📧</Text>
            <View style={{ flex: 1 }}><Text style={styles.settingLabel}>Send feedback</Text><Text style={styles.settingSub}>96aria@gmail.com</Text></View>
            <Text style={styles.chevron}>›</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={handleVersionTap} activeOpacity={1}>
          <Text style={styles.version}>NudgeGo v1.0.0</Text>
        </TouchableOpacity>
        <View style={{ height: Spacing.xl }} />
      </ScrollView>

      {/* ── Avatar Picker Modal ── */}
      <Modal visible={showAvatarPicker} transparent animationType="slide" onRequestClose={() => setShowAvatarPicker(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Choose Avatar</Text>

            {/* Emoji grid */}
            <View style={styles.emojiGrid}>
              {AVATAR_EMOJIS.map(emoji => (
                <TouchableOpacity
                  key={emoji}
                  style={[styles.emojiCell, avatarEmoji === emoji && !profilePhoto && styles.emojiCellActive]}
                  onPress={() => selectEmoji(emoji)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.emojiGlyph}>{emoji}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Photo options */}
            <View style={styles.photoRow}>
              <TouchableOpacity style={styles.photoBtn} onPress={pickPhoto} activeOpacity={0.8}>
                <Text style={styles.photoBtnTxt}>🖼  From Library</Text>
              </TouchableOpacity>
              {Platform.OS !== 'web' && (
                <TouchableOpacity style={styles.photoBtn} onPress={takePhoto} activeOpacity={0.8}>
                  <Text style={styles.photoBtnTxt}>📷  Take Photo</Text>
                </TouchableOpacity>
              )}
            </View>

            {(profilePhoto || avatarEmoji) && (
              <TouchableOpacity style={styles.removeBtn} onPress={() => { setProfilePhoto(null); setAvatarEmoji(''); setShowAvatarPicker(false); }} activeOpacity={0.8}>
                <Text style={styles.removeBtnTxt}>Remove avatar</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity onPress={() => setShowAvatarPicker(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnTxt}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Edit Profile Modal ── */}
      <Modal visible={showEditProfile} transparent animationType="slide" onRequestClose={() => setShowEditProfile(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <Text style={styles.fieldLabel}>YOUR NAME</Text>
            <TextInput style={styles.nameInput} value={editName} onChangeText={setEditName}
              placeholder="Your name..." placeholderTextColor={colors.text.tertiary} returnKeyType="done" />
            <Text style={[styles.fieldLabel, { marginTop: Spacing.md }]}>INTERESTS</Text>
            <View style={styles.interestGrid}>
              {INTERESTS.map(({ cat, emoji }) => {
                const active = editSelected.has(cat);
                return (
                  <TouchableOpacity key={cat} style={[styles.interestChip, active && !editAll && styles.interestChipActive]} onPress={() => toggleEditInterest(cat)} activeOpacity={0.8}>
                    <Text style={styles.interestEmoji}>{emoji}</Text>
                    <Text style={[styles.interestLabel, active && !editAll && styles.interestLabelActive]}>{cat}</Text>
                  </TouchableOpacity>
                );
              })}
              <TouchableOpacity style={[styles.interestChipWide, editAll && styles.interestChipActive]}
                onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setEditAll(true); setEditSelected(new Set()); }}
                activeOpacity={0.8}>
                <Text style={styles.interestEmoji}>✦</Text>
                <Text style={[styles.interestLabel, editAll && styles.interestLabelActive]}>Everything!</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={saveProfile} activeOpacity={0.85}>
              <Text style={styles.saveBtnTxt}>Save changes</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowEditProfile(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnTxt}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Time Picker Modal ── */}
      <Modal visible={showTimePicker} transparent animationType="slide" onRequestClose={() => setShowTimePicker(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Set reminder time</Text>
            <View style={styles.pickerRow}>
              <View style={styles.pickerCol}>
                <TouchableOpacity style={styles.pickerBtn} onPress={() => adjustHour(1)}><Text style={styles.pickerArrow}>▲</Text></TouchableOpacity>
                <Text style={styles.pickerValue}>{pad(pickerHour)}</Text>
                <TouchableOpacity style={styles.pickerBtn} onPress={() => adjustHour(-1)}><Text style={styles.pickerArrow}>▼</Text></TouchableOpacity>
              </View>
              <Text style={styles.pickerColon}>:</Text>
              <View style={styles.pickerCol}>
                <TouchableOpacity style={styles.pickerBtn} onPress={() => adjustMinute(5)}><Text style={styles.pickerArrow}>▲</Text></TouchableOpacity>
                <Text style={styles.pickerValue}>{pad(pickerMinute)}</Text>
                <TouchableOpacity style={styles.pickerBtn} onPress={() => adjustMinute(-5)}><Text style={styles.pickerArrow}>▼</Text></TouchableOpacity>
              </View>
            </View>
            <TouchableOpacity style={styles.saveBtn} onPress={saveTime} activeOpacity={0.85}>
              <Text style={styles.saveBtnTxt}>Set reminder</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setShowTimePicker(false)} style={styles.cancelBtn}>
              <Text style={styles.cancelBtnTxt}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Appearance Modal ── */}
      <Modal visible={showAppearance} transparent animationType="slide" onRequestClose={() => setShowAppearance(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Appearance</Text>
            <Text style={[styles.fieldLabel, { marginBottom: Spacing.md }]}>CHOOSE A THEME</Text>

            {([
              { key: 'system', icon: '🔆', label: 'System default', sub: 'Follows your device setting' },
              { key: 'dark',   icon: '🌙', label: 'Dark mode',      sub: 'Dark backgrounds, easier on the eyes' },
              { key: 'light',  icon: '☀️', label: 'Light mode',     sub: 'Bright and clean look' },
            ] as const).map(opt => (
              <TouchableOpacity
                key={opt.key}
                style={[styles.themeOption, theme === opt.key && styles.themeOptionActive]}
                onPress={() => applyTheme(opt.key)}
                activeOpacity={0.8}
              >
                <Text style={styles.themeIcon}>{opt.icon}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.themeLabel, theme === opt.key && styles.themeLabelActive]}>{opt.label}</Text>
                  <Text style={styles.themeSub}>{opt.sub}</Text>
                </View>
                {theme === opt.key && <Text style={styles.themeCheck}>✓</Text>}
              </TouchableOpacity>
            ))}

            <TouchableOpacity onPress={() => setShowAppearance(false)} style={[styles.cancelBtn, { marginTop: Spacing.md }]}>
              <Text style={styles.cancelBtnTxt}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Streak Goal Picker ── */}
      <Modal visible={showGoalPicker} transparent animationType="slide" onRequestClose={() => setShowGoalPicker(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>Streak Goal</Text>
            <Text style={[styles.fieldLabel, { marginBottom: Spacing.md }]}>CHOOSE YOUR TARGET</Text>

            {([3, 7, 14, 30] as StreakGoal[]).map(days => {
              const goalMeta = { 3: { emoji: '🎯', name: '3-Day Kickstart' }, 7: { emoji: '⚡', name: 'One Week Wonder' }, 14: { emoji: '💎', name: 'Two Week Titan' }, 30: { emoji: '🏆', name: '30-Day Legend' } }[days];
              const active = streakGoal === days;
              return (
                <TouchableOpacity
                  key={days}
                  style={[styles.themeOption, active && styles.themeOptionActive]}
                  onPress={() => { setStreakGoal(days); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); setShowGoalPicker(false); }}
                  activeOpacity={0.8}
                >
                  <Text style={styles.themeIcon}>{goalMeta.emoji}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.themeLabel, active && styles.themeLabelActive]}>{goalMeta.name}</Text>
                    <Text style={styles.themeSub}>{days} days · +{STREAK_GOAL_XP[days]} XP reward</Text>
                  </View>
                  {active && <Text style={styles.themeCheck}>✓</Text>}
                </TouchableOpacity>
              );
            })}

            <TouchableOpacity onPress={() => setShowGoalPicker(false)} style={[styles.cancelBtn, { marginTop: Spacing.md }]}>
              <Text style={styles.cancelBtnTxt}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* ── Dev Tools ── */}
      <DevTools
        visible={showDevTools}
        onClose={() => setShowDevTools(false)}
        onTriggerLevelUp={() => setShowLevelUp(true)}
        onTriggerCompletion={() => setShowCompletion(true)}
      />

      {/* ── Level-up test from dev tools ── */}
      {showLevelUp && (
        <LevelUpModal visible={showLevelUp} level={level} onClose={() => setShowLevelUp(false)} />
      )}

      {/* ── Completion test from dev tools ── */}
      <CompletionModal
        visible={showCompletion}
        challenge={CHALLENGES[0]}
        onClose={() => setShowCompletion(false)}
      />
    </SafeAreaView>
  );
}

const CHIP_SIZE = (width - Spacing.screenPadding * 2 - Spacing.md * 2) / 3;
const EMOJI_CELL = (width - Spacing.screenPadding * 2 - Spacing.xl * 2 - Spacing.sm * 5) / 6;

function makeStyles(c: ColorPalette) {
  return StyleSheet.create({
    safe: { flex: 1 },
    content: { padding: Spacing.screenPadding, gap: Spacing.lg },
    avatarSection: { alignItems: 'center', paddingTop: Spacing.lg, gap: Spacing.sm },
    avatarWrap: { position: 'relative', marginBottom: 4 },
    avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: c.brand.coralTint, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: c.brand.coral },
    avatarImg: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, borderColor: c.brand.coral },
    avatarEmojiLg: { fontSize: 48 },
    avatarInitial: { fontFamily: 'Sora_800ExtraBold', fontSize: 40, color: c.brand.coral },
    cameraTag: { position: 'absolute', bottom: 0, right: 0, width: 28, height: 28, borderRadius: 14, backgroundColor: c.bg.surface2, borderWidth: 2, borderColor: c.border.default, alignItems: 'center', justifyContent: 'center' },
    cameraIcon: { fontSize: 13 },
    name: { ...Typography.h2, color: c.text.primary },
    levelBadge: { backgroundColor: c.bg.surface1, paddingHorizontal: Spacing.md, paddingVertical: 4, borderRadius: Radius.pill, borderWidth: 1, borderColor: c.border.default },
    levelTxt: { ...Typography.bodySm, color: c.accent.gold, fontFamily: 'Inter_600SemiBold' },
    interestsTxt: { ...Typography.bodySm, color: c.text.secondary },
    authBadge: { alignItems: 'center', gap: 2, backgroundColor: c.bg.surface1, borderRadius: Radius.pill, paddingHorizontal: Spacing.md, paddingVertical: 6, borderWidth: 1, borderColor: c.border.default },
    authBadgeTxt: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
    authEmailTxt: { ...Typography.bodySm, color: c.text.tertiary, fontSize: 11 },
    editProfileBtn: { marginTop: Spacing.xs, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.sm, borderRadius: Radius.pill, backgroundColor: c.bg.surface1, borderWidth: 1, borderColor: c.border.default },
    editProfileTxt: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
    statsRow: { flexDirection: 'row', backgroundColor: c.bg.surface1, borderRadius: Radius.card, borderWidth: 1, borderColor: c.border.default, paddingVertical: Spacing.lg },
    statBox: { flex: 1, alignItems: 'center', gap: 4 },
    statNum: { fontFamily: 'Sora_600SemiBold', fontSize: 20, color: c.text.primary },
    statLabel: { ...Typography.bodySm, color: c.text.secondary },
    divider: { width: 1, backgroundColor: c.border.default },
    sectionLabel: { ...Typography.overline, color: c.text.secondary, textTransform: 'uppercase' },
    settingsList: { backgroundColor: c.bg.surface1, borderRadius: Radius.card, borderWidth: 1, borderColor: c.border.default, overflow: 'hidden' },
    settingRow: { flexDirection: 'row', alignItems: 'center', padding: Spacing.lg, gap: Spacing.md },
    settingBorder: { height: 1, backgroundColor: c.border.default, marginLeft: Spacing.lg },
    settingIcon: { fontSize: 22, width: 28, textAlign: 'center' },
    settingLabel: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    settingSub: { ...Typography.bodySm, color: c.text.secondary },
    chevron: { ...Typography.h3, color: c.text.tertiary },
    version: { ...Typography.bodySm, color: c.text.tertiary, textAlign: 'center' },
    modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'flex-end' },
    modalSheet: { backgroundColor: c.bg.surface2, borderTopLeftRadius: Radius.sheet, borderTopRightRadius: Radius.sheet, padding: Spacing.xl, paddingBottom: 48, gap: Spacing.md, borderTopWidth: 1, borderColor: c.border.default },
    modalTitle: { ...Typography.h2, color: c.text.primary, textAlign: 'center', marginBottom: Spacing.xs },
    fieldLabel: { ...Typography.overline, color: c.text.tertiary, textTransform: 'uppercase', letterSpacing: 1 },
    nameInput: { backgroundColor: c.bg.overlay, borderRadius: Radius.card, borderWidth: 1, borderColor: c.border.default, padding: Spacing.md, ...Typography.bodyLg, color: c.text.primary },
    emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center' },
    emojiCell: { width: EMOJI_CELL, aspectRatio: 1, borderRadius: 12, backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: c.border.default },
    emojiCellActive: { borderColor: c.brand.coral, backgroundColor: c.brand.coralTint },
    emojiGlyph: { fontSize: 28 },
    photoRow: { flexDirection: 'row', gap: Spacing.md },
    photoBtn: { flex: 1, height: 46, borderRadius: Radius.button, backgroundColor: c.bg.overlay, borderWidth: 1, borderColor: c.border.default, alignItems: 'center', justifyContent: 'center' },
    photoBtnTxt: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold' },
    removeBtn: { alignItems: 'center', paddingVertical: Spacing.sm },
    removeBtnTxt: { ...Typography.bodySm, color: c.semantic.error, fontFamily: 'Inter_600SemiBold' },
    interestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
    interestChip: { width: CHIP_SIZE, aspectRatio: 1.2, backgroundColor: c.bg.overlay, borderRadius: Radius.card, borderWidth: 1.5, borderColor: c.border.default, alignItems: 'center', justifyContent: 'center', gap: 4 },
    interestChipWide: { width: '100%', paddingVertical: Spacing.md, backgroundColor: c.bg.overlay, borderRadius: Radius.card, borderWidth: 1.5, borderColor: c.border.default, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm },
    interestChipActive: { backgroundColor: c.brand.coralTint, borderColor: c.brand.coral },
    interestEmoji: { fontSize: 22 },
    interestLabel: { ...Typography.bodySm, color: c.text.secondary, fontFamily: 'Inter_600SemiBold', textAlign: 'center' },
    interestLabelActive: { color: c.brand.coral },
    saveBtn: { backgroundColor: c.brand.coral, borderRadius: Radius.button, height: 52, alignItems: 'center', justifyContent: 'center', marginTop: Spacing.sm },
    saveBtnTxt: { ...Typography.button, color: c.text.onAccent },
    cancelBtn: { alignItems: 'center', paddingVertical: Spacing.md },
    cancelBtnTxt: { ...Typography.body, color: c.text.tertiary },
    themeOption: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, padding: Spacing.md, borderRadius: Radius.card, borderWidth: 1.5, borderColor: c.border.default, backgroundColor: c.bg.overlay, marginBottom: Spacing.sm },
    themeOptionActive: { backgroundColor: c.brand.coralTint, borderColor: c.brand.coral },
    themeIcon: { fontSize: 26, width: 34, textAlign: 'center' },
    themeLabel: { ...Typography.body, color: c.text.primary, fontFamily: 'Inter_600SemiBold' },
    themeLabelActive: { color: c.brand.coral },
    themeSub: { ...Typography.bodySm, color: c.text.tertiary, marginTop: 2 },
    themeCheck: { color: c.brand.coral, fontFamily: 'Inter_600SemiBold', fontSize: 18 },
    pickerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.xl },
    pickerCol: { alignItems: 'center', gap: Spacing.md },
    pickerBtn: { width: 48, height: 48, borderRadius: 24, backgroundColor: c.bg.overlay, alignItems: 'center', justifyContent: 'center' },
    pickerArrow: { color: c.text.secondary, fontSize: 16 },
    pickerValue: { fontFamily: 'Sora_800ExtraBold', fontSize: 48, color: c.text.primary, minWidth: 70, textAlign: 'center' },
    pickerColon: { fontFamily: 'Sora_800ExtraBold', fontSize: 48, color: c.text.secondary, marginBottom: 8 },
  });
}
