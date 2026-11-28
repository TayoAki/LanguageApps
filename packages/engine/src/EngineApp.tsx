import React, { useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import * as SystemUI from 'expo-system-ui';

import { AppProvider, useApp } from './AppContext';
import { configureAudio, detectVoice } from './audio/audio';
import { dayKey } from './logic/dates';
import { RootNavigator } from './navigation/RootNavigator';
import { scheduleReminders, setupNotificationHandler } from './notifications/reminders';
import { setQuestAudio, useProgress } from './state/store';
import type { AppConfig } from './types';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** The whole app. A language app renders `<EngineApp config={config} />` and nothing else. */
export function EngineApp({ config }: { config: AppConfig }) {
  const [fontsLoaded, fontError] = useFonts(config.fontAssets ?? {});
  const hydrated = useProgress((s) => s.hydrated);
  const sound = useProgress((s) => s.settings.sound);
  const haptics = useProgress((s) => s.settings.haptics);
  const [voiceChecked, setVoiceChecked] = useState(false);

  useEffect(() => {
    const clips = config.audio ?? {};
    configureAudio({
      locale: config.course.speechLocale,
      clips,
      onPlay: () => useProgress.getState().recordListen(),
    });
    setupNotificationHandler();
    SystemUI.setBackgroundColorAsync(config.theme.colors.background).catch(() => undefined);
    // Don't hold the splash screen hostage to a slow text-to-speech engine.
    const timeout = new Promise<boolean>((r) => setTimeout(() => r(!!config.course.speechLocale), 1500));
    Promise.race([detectVoice(), timeout]).then((ok) => {
      setQuestAudio(ok || Object.keys(clips).length > 0);
      setVoiceChecked(true);
    });
  }, [config]);

  useEffect(() => {
    configureAudio({ sound, haptics });
  }, [sound, haptics]);

  const ready = (fontsLoaded || !!fontError) && hydrated && voiceChecked;
  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  if (!ready) return null;
  return (
    <SafeAreaProvider>
      <AppProvider config={config}>
        <ReminderSync />
        <RootNavigator />
      </AppProvider>
    </SafeAreaProvider>
  );
}

/** Keeps the next 7 days of reminders in sync with progress and settings. */
function ReminderSync() {
  const { config } = useApp();
  const onboarded = useProgress((s) => s.onboarded);
  const reminder = useProgress((s) => s.reminder);
  const lastDay = useProgress((s) => s.streak.lastDay);
  const streak = useProgress((s) => s.streak.current);
  const name = useProgress((s) => s.profile.name);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => {
      if (st === 'active') {
        useProgress.getState().ensureToday();
        setTick((x) => x + 1);
      }
    });
    return () => sub.remove();
  }, []);

  useEffect(() => {
    if (!onboarded) return;
    void scheduleReminders({
      enabled: reminder.enabled,
      hour: reminder.hour,
      minute: reminder.minute,
      title: config.appName,
      bodies: config.copy.reminders,
      doneToday: lastDay === dayKey(),
      streak,
      name,
    });
  }, [onboarded, reminder.enabled, reminder.hour, reminder.minute, lastDay, streak, name, tick, config]);
  return null;
}
