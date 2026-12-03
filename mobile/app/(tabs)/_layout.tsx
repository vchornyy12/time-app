import { useState } from 'react'
import { Tabs } from 'expo-router'
import { CalendarDays, ClipboardCheck, Inbox, Zap, List } from 'lucide-react-native'
import { Text, TouchableOpacity } from 'react-native'
import { SettingsModal } from '../../components/SettingsModal'

export default function TabsLayout() {
  const [accountOpen, setAccountOpen] = useState(false)
  return (
    <>
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: '#181818' },
        headerTintColor: '#fff',
        headerShadowVisible: false,
        headerRight: () => (
          <TouchableOpacity accessibilityRole="button" accessibilityLabel="Settings"
            style={{ padding: 12 }} onPress={() => setAccountOpen(true)}>
            <Text style={{ color: '#3ECF8E' }}>Settings</Text>
          </TouchableOpacity>
        ),
        tabBarStyle: {
          backgroundColor: '#181818',
          borderTopColor: 'rgba(255,255,255,0.08)',
        },
        tabBarActiveTintColor: '#3ECF8E',
        tabBarInactiveTintColor: 'rgba(255,255,255,0.40)',
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Today',
          tabBarIcon: ({ color, size }) => <CalendarDays color={color} size={size} />,
        }}
      />
      <Tabs.Screen
        name="inbox"
        options={{
          title: 'Inbox',
          tabBarIcon: ({ color, size }) => <Inbox color={color} size={size} />,
        }}
      />
      <Tabs.Screen name="next-actions" options={{ title: 'Next Actions', tabBarIcon: ({ color, size }) => <Zap color={color} size={size} /> }} />
      <Tabs.Screen name="lists" options={{ title: 'Lists', tabBarIcon: ({ color, size }) => <List color={color} size={size} /> }} />
      <Tabs.Screen name="review" options={{ title: 'Review', tabBarIcon: ({ color, size }) => <ClipboardCheck color={color} size={size} /> }} />
    </Tabs>
    <SettingsModal visible={accountOpen} onClose={() => setAccountOpen(false)} />
    </>
  )
}
