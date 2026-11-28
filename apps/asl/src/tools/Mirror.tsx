import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Platform, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import {
  Button,
  Card,
  MascotBubble,
  TipBox,
  Txt,
  sfx,
  useApp,
  useProgress,
  withAlpha,
  type Item,
  type PracticeToolProps,
} from '@langapps/engine';

import { SignTarget } from '../sign/SignCard';
import { ToolHeader } from './ToolHeader';

const PRIVACY_LINE = 'Only you can see this. Nothing is recorded or saved.';

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Signs the learner has already met (with a sign description), topped up with starter signs. */
function useDeck(): { deck: Item[]; starter: boolean } {
  const { index } = useApp();
  const srs = useProgress((s) => s.srs);
  // Build once per visit so the deck doesn't reshuffle while practicing.
  const [snapshot] = useState(() => srs);
  return useMemo(() => {
    const seen = index.itemOrder.filter((it) => snapshot[it.id] && it.sign);
    const starter = seen.length < 4;
    const extra = starter ? index.itemOrder.filter((it) => it.sign && !snapshot[it.id]).slice(0, 8 - seen.length) : [];
    return { deck: shuffle([...seen, ...extra]), starter };
  }, [index, snapshot]);
}

function PromptCard({ item, big }: { item: Item; big?: boolean }) {
  return (
    <Card style={{ gap: 10 }}>
      <SignTarget item={item} variant={big ? 'hero' : 'compact'} />
      <Txt variant="small" muted>
        Means: {item.meaning}
      </Txt>
    </Card>
  );
}

/**
 * Practice tool: sign along with prompt cards while the front camera shows you to yourself.
 * The camera is only a live preview. Nothing is captured, recorded, saved or uploaded.
 */
export function Mirror({ onClose, onFinish }: PracticeToolProps) {
  const { theme: t } = useApp();
  const { height } = useWindowDimensions();
  const [permission, requestPermission] = useCameraPermissions();
  const [phase, setPhase] = useState<'intro' | 'camera' | 'cards'>('intro');
  const [denied, setDenied] = useState<{ canAskAgain: boolean } | null>(null);
  const [cameraNote, setCameraNote] = useState<string | null>(null);
  const { deck, starter } = useDeck();
  const [pos, setPos] = useState(0);
  const [practiced, setPracticed] = useState(0);

  // If the learner already allowed the camera on an earlier visit, go straight to the mirror.
  useEffect(() => {
    if (phase === 'intro' && permission?.granted) setPhase('camera');
  }, [permission?.granted, phase]);

  const askCamera = async () => {
    try {
      const res = await requestPermission();
      if (res.granted) {
        setDenied(null);
        setPhase('camera');
      } else {
        setDenied({ canAskAgain: res.canAskAgain });
      }
    } catch {
      setDenied({ canAskAgain: false });
      setCameraNote('This device or browser couldn’t open a camera. You can still practice with the cards.');
    }
  };

  const item = deck.length ? deck[pos % deck.length] : null;
  const xp = Math.min(15, 5 + practiced);
  const nextSign = () => {
    sfx('tap');
    setPracticed((n) => n + 1);
    setPos((p) => p + 1);
  };
  const finish = () => (practiced > 0 ? onFinish(xp) : onClose());

  const controls = (
    <View style={{ gap: 8 }}>
      <Button title="I signed it · next sign" icon="arrow-forward" onPress={nextSign} testID="mirror-next" />
      <Button title={practiced > 0 ? `Done (+${xp} XP)` : 'Done'} variant="secondary" onPress={finish} testID="mirror-done" />
    </View>
  );

  if (phase === 'intro') {
    return (
      <View style={{ flex: 1 }}>
        <ToolHeader title="Mirror" onClose={onClose} />
        <ScrollView contentContainerStyle={{ padding: 20, gap: 16, paddingBottom: 40 }}>
          <MascotBubble mood="happy" size={88} text="Want to see your own signing?" />
          <Card style={{ gap: 10 }}>
            <Txt variant="h2">How Mirror works</Txt>
            <Txt>
              Mirror shows your front camera next to a sign card, so you can watch your own hands and face while you sign, just like a mirror.
            </Txt>
            <Txt variant="bodyBold">Nothing is recorded or saved, and nothing leaves your phone.</Txt>
          </Card>
          {denied ? (
            <TipBox
              text={
                cameraNote ??
                (denied.canAskAgain
                  ? 'No problem. You can turn the camera on any time, or practice with the cards and a real mirror.'
                  : 'The camera is off for Signpal. You can allow it in your phone’s Settings, or practice with the cards and a real mirror.')
              }
            />
          ) : null}
          <Button title="Turn on the camera" icon="camera" onPress={askCamera} testID="mirror-camera" />
          {denied && !denied.canAskAgain && !cameraNote && Platform.OS !== 'web' ? (
            <Button title="Open Settings" variant="secondary" icon="settings-outline" onPress={() => void Linking.openSettings()} />
          ) : null}
          <Button title="Practice without the camera" variant="ghost" onPress={() => setPhase('cards')} testID="mirror-cards" />
        </ScrollView>
      </View>
    );
  }

  if (!item) {
    return (
      <View style={{ flex: 1 }}>
        <ToolHeader title="Mirror" onClose={onClose} />
        <View style={{ padding: 20 }}>
          <Txt center muted>
            Finish a lesson and your signs will show up here.
          </Txt>
        </View>
      </View>
    );
  }

  if (phase === 'cards') {
    return (
      <View style={{ flex: 1 }}>
        <ToolHeader title="Sign it yourself" onClose={onClose} />
        <ScrollView contentContainerStyle={{ padding: 16, gap: 14, paddingBottom: 40 }}>
          {cameraNote ? <TipBox text={cameraNote} /> : null}
          {starter ? <TipBox text="These are starter signs. Finish lessons and Mirror will use the signs you’ve learned." /> : null}
          <PromptCard item={item} big />
          <Txt variant="small" muted center>
            Sign it three times: slowly, at normal speed, then like you mean it. A real mirror helps.
          </Txt>
          {controls}
        </ScrollView>
      </View>
    );
  }

  const camHeight = Math.max(200, Math.min(360, Math.round(height * 0.38)));
  return (
    <View style={{ flex: 1 }}>
      <ToolHeader title="Mirror" onClose={onClose} />
      <ScrollView contentContainerStyle={{ padding: 12, gap: 12, paddingBottom: 32 }}>
        <View style={{ height: camHeight, borderRadius: 24, overflow: 'hidden', backgroundColor: '#14102B' }}>
          <CameraView
            style={{ flex: 1 }}
            facing="front"
            onMountError={() => {
              setCameraNote('The camera couldn’t start, so here are the cards on their own.');
              setPhase('cards');
            }}
          />
          <View
            pointerEvents="none"
            style={{
              position: 'absolute',
              left: 10,
              right: 10,
              bottom: 10,
              borderRadius: 12,
              paddingVertical: 6,
              paddingHorizontal: 10,
              backgroundColor: withAlpha('#000000', 0.45),
            }}
          >
            <Text style={{ fontFamily: t.fonts.bold, fontSize: 12, color: '#FFFFFF', textAlign: 'center' }}>🔒 {PRIVACY_LINE}</Text>
          </View>
        </View>
        {starter ? <TipBox text="Starter signs for now. Finish lessons and Mirror will use the signs you’ve learned." /> : null}
        <PromptCard item={item} />
        <Txt variant="small" muted center>
          Sign it three times: slowly, at normal speed, then like you mean it. Check your handshape, where your hand is, and your face.
        </Txt>
        {controls}
      </ScrollView>
    </View>
  );
}
