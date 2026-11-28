import React from 'react';
import { Linking, ScrollView, View } from 'react-native';

import { useApp } from '../AppContext';
import { Header } from '../components/Header';
import { Button, Card, Screen, Txt } from '../components/primitives';

/** Plain-language privacy policy. Mirrors docs/privacy/<app>.html. */
export function privacySections(appName: string, opts: { camera: boolean; supportEmail?: string }) {
  return [
    {
      title: 'The short version',
      body: `${appName} doesn’t collect, store or share any personal data. There’s no account, no ads, no analytics and no tracking.`,
    },
    {
      title: 'What stays on your device',
      body: 'Your progress (lessons, streak, XP, saved words, wins and settings) is saved only on your phone. Deleting the app deletes it. You can also erase it any time in Settings → Reset all progress.',
    },
    {
      title: 'Notifications',
      body: 'If you turn on reminders, they are scheduled on your device. No server sends them, and you can turn them off in Settings or in your phone’s settings.',
    },
    {
      title: 'Audio',
      body: 'Pronunciation uses audio bundled with the app or your phone’s built-in text-to-speech. The app never records your voice.',
    },
    ...(opts.camera
      ? [
          {
            title: 'Camera',
            body: 'Mirror practice shows your front camera live on screen so you can watch your own signing. Nothing is recorded, saved or sent anywhere.',
          },
        ]
      : []),
    {
      title: 'Sharing',
      body: 'When you share a card, your phone’s share sheet sends it to the app you choose. We never see what you share.',
    },
    {
      title: 'Children',
      body: `${appName} is suitable for all ages and collects no data from anyone, including children.`,
    },
    {
      title: 'Contact',
      body: opts.supportEmail ? `Questions? Email ${opts.supportEmail}.` : 'Questions? Contact us through the App Store listing.',
    },
  ];
}

export function PrivacyScreen() {
  const { config } = useApp();
  const camera = (config.practiceTools ?? []).some((t) => /mirror|camera/i.test(t.id + t.title));
  const sections = privacySections(config.appName, { camera, supportEmail: config.links.supportEmail });
  return (
    <Screen>
      <Header title="Privacy policy" />
      <ScrollView contentContainerStyle={{ padding: 16, gap: 12, paddingBottom: 40 }}>
        <Txt variant="caption" muted>
          Last updated November 2026
        </Txt>
        {sections.map((s) => (
          <Card key={s.title} style={{ gap: 6 }} lip={2}>
            <Txt variant="h3">{s.title}</Txt>
            <Txt>{s.body}</Txt>
          </Card>
        ))}
        {config.links.privacyUrl ? (
          <View style={{ marginTop: 6 }}>
            <Button title="Open the web version" variant="secondary" icon="open-outline" onPress={() => Linking.openURL(config.links.privacyUrl as string)} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
