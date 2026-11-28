import React, { useState } from 'react';
import { Linking, Platform, ScrollView, Switch, View } from 'react-native';
import * as StoreReview from 'expo-store-review';
import Constants from 'expo-constants';

import { useApp } from '../AppContext';
import { releaseAudio } from '../audio/audio';
import { ConfirmModal } from '../components/ConfirmModal';
import { Header } from '../components/Header';
import { Card, Chip, Divider, ListRow, Screen, Txt } from '../components/primitives';
import { DAILY_GOALS } from '../logic/progress';
import type { RootScreenProps } from '../navigation/types';
import { cancelReminders, formatTime, requestNotificationPermission } from '../notifications/reminders';
import { useProgress } from '../state/store';
import { withAlpha } from '../theme/theme';

function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const { theme: t } = useApp();
  return (
    <Switch
      accessibilityLabel={label}
      value={value}
      onValueChange={onChange}
      trackColor={{ true: t.colors.primary, false: t.colors.surfaceAlt }}
      thumbColor="#FFFFFF"
      ios_backgroundColor={t.colors.surfaceAlt}
    />
  );
}

const TIMES = [
  { label: 'Morning', hour: 8, minute: 0 },
  { label: 'Lunch', hour: 12, minute: 30 },
  { label: 'Evening', hour: 19, minute: 0 },
  { label: 'Late evening', hour: 21, minute: 0 },
];

export function SettingsScreen({ navigation }: RootScreenProps<'Settings'>) {
  const { config, theme: t } = useApp();
  const settings = useProgress((s) => s.settings);
  const setSettings = useProgress((s) => s.setSettings);
  const reminder = useProgress((s) => s.reminder);
  const setReminder = useProgress((s) => s.setReminder);
  const goal = useProgress((s) => s.dailyGoalXp);
  const setDailyGoal = useProgress((s) => s.setDailyGoal);
  const resetAll = useProgress((s) => s.resetAll);
  const [confirmReset, setConfirmReset] = useState(false);
  const [permDenied, setPermDenied] = useState(false);
  const course = config.course;
  const version = Constants.expoConfig?.version ?? '1.0.0';

  const toggleReminder = async (on: boolean) => {
    if (on && Platform.OS !== 'web') {
      const ok = await requestNotificationPermission();
      setPermDenied(!ok);
      setReminder({ enabled: ok });
    } else {
      setReminder({ enabled: false });
      void cancelReminders();
    }
  };

  const email = config.links.supportEmail;

  return (
    <Screen>
      <Header title="Settings" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
        <Txt variant="label" muted>
          Learning
        </Txt>
        <Card style={{ gap: 12 }}>
          <Txt variant="bodyBold">Daily goal</Txt>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {DAILY_GOALS.map((g) => (
              <Chip
                key={g.xp}
                label={`${g.minutes} min`}
                onPress={() => setDailyGoal(g.xp)}
                color={goal === g.xp ? t.colors.onPrimary : t.colors.text}
                bg={goal === g.xp ? t.colors.primary : t.colors.surfaceAlt}
                accessibilityLabel={`${g.minutes} minutes a day, ${g.label}`}
              />
            ))}
          </View>
          <Divider />
          {course.hasRomanization ? (
            <ListRow
              title={`Show ${course.romanizationLabel?.toLowerCase() ?? 'romanization'}`}
              subtitle="Latin letters under the script"
              right={<Toggle label="Romanization" value={settings.romanization} onChange={(v) => setSettings({ romanization: v })} />}
            />
          ) : null}
          {course.speechLocale ? (
            <ListRow title="Play audio automatically" right={<Toggle label="Autoplay audio" value={settings.autoplay} onChange={(v) => setSettings({ autoplay: v })} />} />
          ) : null}
          <ListRow title="Sound effects" right={<Toggle label="Sound effects" value={settings.sound} onChange={(v) => setSettings({ sound: v })} />} />
          {Platform.OS !== 'web' ? <ListRow title="Haptics" right={<Toggle label="Haptics" value={settings.haptics} onChange={(v) => setSettings({ haptics: v })} />} /> : null}
        </Card>

        {Platform.OS !== 'web' ? (
          <>
            <Txt variant="label" muted>
              Reminder
            </Txt>
            <Card style={{ gap: 12 }}>
              <ListRow
                title="Daily reminder"
                subtitle={reminder.enabled ? `Every day at ${formatTime(reminder.hour, reminder.minute)}` : 'Off'}
                right={<Toggle label="Daily reminder" value={reminder.enabled} onChange={toggleReminder} />}
              />
              {permDenied ? (
                <Txt variant="small" color={t.colors.danger}>
                  Notifications are off for {config.appName}. You can allow them in your phone’s Settings.
                </Txt>
              ) : null}
              {reminder.enabled ? (
                <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                  {TIMES.map((x) => {
                    const sel = reminder.hour === x.hour && reminder.minute === x.minute;
                    return (
                      <Chip
                        key={x.label}
                        label={`${x.label} · ${formatTime(x.hour, x.minute)}`}
                        onPress={() => setReminder({ hour: x.hour, minute: x.minute })}
                        color={sel ? t.colors.onPrimary : t.colors.text}
                        bg={sel ? t.colors.primary : t.colors.surfaceAlt}
                      />
                    );
                  })}
                </View>
              ) : null}
            </Card>
          </>
        ) : null}

        <Txt variant="label" muted>
          Your data
        </Txt>
        <Card style={{ paddingVertical: 4 }}>
          <View style={{ flexDirection: 'row', gap: 10, paddingVertical: 12, alignItems: 'center' }}>
            <View style={{ width: 28, alignItems: 'center' }}>
              <Txt variant="h2">🔒</Txt>
            </View>
            <Txt variant="small" style={{ flex: 1 }}>
              No account and no tracking. Your progress is saved only on this device.
            </Txt>
          </View>
          <Divider />
          <ListRow icon="trash-outline" title="Reset all progress" danger onPress={() => setConfirmReset(true)} />
        </Card>

        <Txt variant="label" muted>
          About
        </Txt>
        <Card style={{ paddingVertical: 4 }}>
          <ListRow icon="shield-checkmark-outline" title="Privacy policy" onPress={() => navigation.navigate('Privacy')} />
          {email ? (
            <ListRow
              icon="mail-outline"
              title="Contact support"
              subtitle={email}
              onPress={() => Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(`${config.appName} support`)}`)}
            />
          ) : null}
          {email ? (
            <ListRow
              icon="flag-outline"
              title="Report a mistake in a lesson"
              subtitle="Help us make the course better"
              onPress={() => Linking.openURL(`mailto:${email}?subject=${encodeURIComponent(`${config.appName}: content mistake`)}`)}
            />
          ) : null}
          {Platform.OS !== 'web' ? (
            <ListRow
              icon="star-outline"
              title={`Rate ${config.appName}`}
              onPress={async () => {
                try {
                  if (await StoreReview.hasAction()) await StoreReview.requestReview();
                } catch {
                  // ignore
                }
              }}
            />
          ) : null}
        </Card>

        {config.credits?.length ? (
          <Card style={{ gap: 6, backgroundColor: withAlpha(t.colors.surfaceAlt, 0.6) }} lip={2}>
            <Txt variant="label" muted>
              Credits
            </Txt>
            {config.credits.map((c) => (
              <Txt key={c} variant="caption" muted>
                {c}
              </Txt>
            ))}
          </Card>
        ) : null}
        <Txt variant="caption" muted center>
          {config.appName} {version}
        </Txt>
      </ScrollView>
      <ConfirmModal
        visible={confirmReset}
        title="Reset all progress?"
        body="This erases your streak, XP, wins and lessons on this device. It can’t be undone."
        cancelLabel="Keep my progress"
        confirmLabel="Reset everything"
        danger
        onCancel={() => setConfirmReset(false)}
        onConfirm={() => {
          setConfirmReset(false);
          releaseAudio();
          void cancelReminders();
          resetAll();
        }}
      />
    </Screen>
  );
}
