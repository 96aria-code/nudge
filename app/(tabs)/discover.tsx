import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Colors } from '../../constants/Colors';
import { Typography } from '../../constants/Typography';
import { Spacing } from '../../constants/Spacing';

export default function DiscoverScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.title}>Discover</Text>
        <Text style={styles.sub}>Browse challenges by category</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.bg.canvas },
  content: { flex: 1, padding: Spacing.screenPadding, gap: Spacing.sm },
  title: { ...Typography.h1, color: Colors.text.primary },
  sub: { ...Typography.body, color: Colors.text.secondary },
});
