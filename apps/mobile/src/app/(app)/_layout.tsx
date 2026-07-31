import { colors } from '@fittrack/design-tokens';
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

const icons = {
  today: '⌂',
  nutrition: '◒',
  training: '◆',
  progress: '↗',
  settings: '⚙',
} as const;

export default function AppTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primaryStrong,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          height: 72,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
        },
      }}>
      <Tabs.Screen
        name="today"
        options={{
          title: 'Hôm nay',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>{icons.today}</Text>,
        }}
      />
      <Tabs.Screen
        name="nutrition"
        options={{
          title: 'Dinh dưỡng',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>{icons.nutrition}</Text>,
        }}
      />
      <Tabs.Screen
        name="training"
        options={{
          title: 'Tập luyện',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>{icons.training}</Text>,
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: 'Tiến độ',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>{icons.progress}</Text>,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Cài đặt',
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 18 }}>{icons.settings}</Text>,
        }}
      />
    </Tabs>
  );
}
