import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { DefaultTheme, NavigationContainer, type Theme as NavTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, type BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';

import { useApp } from '../AppContext';
import { haptic } from '../audio/audio';
import { useTodayQuests, useProgress } from '../state/store';
import { withAlpha } from '../theme/theme';
import { HomeScreen } from '../screens/HomeScreen';
import { LessonCompleteScreen } from '../screens/LessonCompleteScreen';
import { LessonScreen } from '../screens/LessonScreen';
import { OnboardingScreen } from '../screens/OnboardingScreen';
import { PhrasebookScreen } from '../screens/PhrasebookScreen';
import { PracticeScreen } from '../screens/PracticeScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { QuestsScreen } from '../screens/QuestsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ShareScreen } from '../screens/ShareScreen';
import { StreakScreen } from '../screens/StreakScreen';
import { ToolScreen } from '../screens/ToolScreen';
import { UnitGuideScreen } from '../screens/UnitGuideScreen';
import type { RootStackParamList, TabParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tabs = createBottomTabNavigator<TabParamList>();

type IconName = React.ComponentProps<typeof Ionicons>['name'];
const TAB_ICONS: Record<keyof TabParamList, [IconName, IconName, string]> = {
  Learn: ['map', 'map-outline', 'Learn'],
  Practice: ['barbell', 'barbell-outline', 'Practice'],
  Quests: ['trophy', 'trophy-outline', 'Quests'],
  Profile: ['person-circle', 'person-circle-outline', 'Profile'],
};

function TabBar({ state, navigation }: BottomTabBarProps) {
  const { theme: t } = useApp();
  const insets = useSafeAreaInsets();
  const { allDone, chestClaimed } = useTodayQuests();
  const chestReady = allDone && !chestClaimed;
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: t.colors.surface,
        borderTopWidth: 2,
        borderTopColor: t.colors.border,
        paddingBottom: Math.max(insets.bottom, 8),
        paddingTop: 8,
        paddingHorizontal: 8,
      }}
    >
      {state.routes.map((route, i) => {
        const focused = state.index === i;
        const [on, off, label] = TAB_ICONS[route.name as keyof TabParamList];
        const color = focused ? t.colors.primary : t.colors.textMuted;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={label}
            onPress={() => {
              haptic('tap');
              const e = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !e.defaultPrevented) navigation.navigate(route.name);
            }}
            style={{ flex: 1, alignItems: 'center' }}
          >
            <View
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                paddingVertical: 6,
                paddingHorizontal: 16,
                borderRadius: 14,
                backgroundColor: focused ? withAlpha(t.colors.primary, 0.12) : 'transparent',
              }}
            >
              <Ionicons name={focused ? on : off} size={25} color={color} />
              {route.name === 'Quests' && chestReady ? (
                <View style={{ position: 'absolute', top: 4, right: 12, width: 10, height: 10, borderRadius: 5, backgroundColor: t.colors.danger, borderWidth: 2, borderColor: t.colors.surface }} />
              ) : null}
            </View>
            <Text style={{ fontFamily: focused ? t.fonts.heavy : t.fonts.bold, fontSize: 11, color, marginTop: 2 }}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function MainTabs() {
  return (
    <Tabs.Navigator tabBar={(p) => <TabBar {...p} />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="Learn" component={HomeScreen} />
      <Tabs.Screen name="Practice" component={PracticeScreen} />
      <Tabs.Screen name="Quests" component={QuestsScreen} />
      <Tabs.Screen name="Profile" component={ProfileScreen} />
    </Tabs.Navigator>
  );
}

export function RootNavigator() {
  const { theme: t } = useApp();
  const onboarded = useProgress((s) => s.onboarded);
  const navTheme: NavTheme = {
    ...DefaultTheme,
    colors: { ...DefaultTheme.colors, background: t.colors.background, card: t.colors.surface, primary: t.colors.primary, text: t.colors.text, border: t.colors.border },
  };
  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style="dark" />
      <Stack.Navigator screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.colors.background } }}>
        {!onboarded ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={MainTabs} />
            <Stack.Screen name="Lesson" component={LessonScreen} options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'slide_from_bottom' }} />
            <Stack.Screen name="LessonComplete" component={LessonCompleteScreen} options={{ presentation: 'fullScreenModal', gestureEnabled: false, animation: 'fade' }} />
            <Stack.Screen name="Streak" component={StreakScreen} options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
            <Stack.Screen name="Tool" component={ToolScreen} options={{ presentation: 'fullScreenModal', gestureEnabled: false }} />
            <Stack.Screen name="Share" component={ShareScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="UnitGuide" component={UnitGuideScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen name="Privacy" component={PrivacyScreen} />
            <Stack.Screen name="Phrasebook" component={PhrasebookScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
