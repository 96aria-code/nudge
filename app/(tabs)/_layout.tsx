import { Tabs } from 'expo-router';
import { View, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';

type TabIconProps = {
  name: React.ComponentProps<typeof Ionicons>['name'];
  focused: boolean;
  iconColor: string;
  dotColor: string;
};

function TabIcon({ name, focused, iconColor, dotColor }: TabIconProps) {
  return (
    <View style={styles.iconWrap}>
      {focused && <View style={[styles.dot, { backgroundColor: dotColor }]} />}
      <Ionicons name={name} size={24} color={iconColor} />
    </View>
  );
}

export default function TabLayout() {
  const { colors } = useApp();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: colors.bg.surface2,
          borderTopWidth: 1,
          borderTopColor: colors.border.default,
          height: 64,
          paddingBottom: 8,
          paddingTop: 8,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'sunny' : 'sunny-outline'}
              focused={focused}
              iconColor={focused ? colors.brand.coral : colors.text.tertiary}
              dotColor={colors.brand.coral}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'flame' : 'flame-outline'}
              focused={focused}
              iconColor={focused ? colors.brand.coral : colors.text.tertiary}
              dotColor={colors.brand.coral}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'trophy' : 'trophy-outline'}
              focused={focused}
              iconColor={focused ? colors.brand.coral : colors.text.tertiary}
              dotColor={colors.brand.coral}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name={focused ? 'person' : 'person-outline'}
              focused={focused}
              iconColor={focused ? colors.brand.coral : colors.text.tertiary}
              dotColor={colors.brand.coral}
            />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconWrap: { alignItems: 'center', justifyContent: 'center', gap: 3 },
  dot: { width: 4, height: 4, borderRadius: 2, position: 'absolute', top: -6 },
});
