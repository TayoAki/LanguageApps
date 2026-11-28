import { Platform } from 'react-native';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';

import type { AudioSource } from '../types';

type Sfx = 'correct' | 'wrong' | 'complete' | 'streak' | 'tap';

const SFX_SOURCES: Record<Sfx, number> = {
  correct: require('../../assets/sfx/correct.wav'),
  wrong: require('../../assets/sfx/wrong.wav'),
  complete: require('../../assets/sfx/complete.wav'),
  streak: require('../../assets/sfx/streak.wav'),
  tap: require('../../assets/sfx/tap.wav'),
};

interface AudioConfig {
  locale: string | null;
  clips: Record<string, AudioSource>;
  sound: boolean;
  haptics: boolean;
  onPlay?: () => void;
}

const state: AudioConfig & { voiceOk: boolean | null; voiceId?: string } = {
  locale: null,
  clips: {},
  sound: true,
  haptics: true,
  voiceOk: null,
};

let sfxPlayers: Partial<Record<Sfx, AudioPlayer>> = {};
let voicePlayer: AudioPlayer | null = null;
let modeSet = false;

async function ensureMode() {
  if (modeSet) return;
  modeSet = true;
  try {
    // Language audio should play even with the ringer switch off.
    await setAudioModeAsync({ playsInSilentMode: true, shouldPlayInBackground: false });
  } catch {
    // Non-fatal: audio still plays with the default session.
  }
}

export function configureAudio(cfg: Partial<AudioConfig>) {
  Object.assign(state, cfg);
}

/** Checks once whether the device has a text-to-speech voice for the course locale. */
export async function detectVoice(): Promise<boolean> {
  if (!state.locale) return (state.voiceOk = false);
  if (state.voiceOk !== null) return state.voiceOk;
  if (Platform.OS === 'web') return (state.voiceOk = true);
  try {
    const voices = await Speech.getAvailableVoicesAsync();
    const want = state.locale.toLowerCase();
    const lang = want.split('-')[0];
    // Tagalog voices are usually labelled Filipino ("fil").
    const aliases = lang === 'tl' ? ['tl', 'fil'] : lang === 'fil' ? ['fil', 'tl'] : [lang];
    const exact = voices.find((v) => v.language?.toLowerCase().replace('_', '-') === want);
    const loose = voices.find((v) => aliases.includes((v.language ?? '').toLowerCase().split(/[-_]/)[0]));
    const pick = exact ?? loose;
    state.voiceId = pick?.identifier;
    state.voiceOk = !!pick;
  } catch {
    state.voiceOk = false;
  }
  return state.voiceOk;
}

/** True when this text can be played (bundled clip or a TTS voice). */
export function canSpeak(text?: string | null): boolean {
  if (!text) return false;
  if (state.clips[text] !== undefined) return true;
  return !!state.locale && state.voiceOk !== false;
}

/** Whether the course has any audio at all. */
export function courseHasAudio(): boolean {
  return Object.keys(state.clips).length > 0 || (!!state.locale && state.voiceOk !== false);
}

export function speak(text: string, slow = false) {
  if (!text) return;
  state.onPlay?.();
  const clip = state.clips[text];
  if (clip !== undefined) {
    void ensureMode();
    try {
      Speech.stop();
      if (!voicePlayer) voicePlayer = createAudioPlayer(clip);
      else voicePlayer.replace(clip);
      voicePlayer.setPlaybackRate(slow ? 0.7 : 1);
      void voicePlayer.seekTo(0);
      voicePlayer.play();
      return;
    } catch {
      // fall through to TTS
    }
  }
  if (!state.locale) return;
  void ensureMode();
  Speech.stop();
  Speech.speak(text, {
    language: state.locale,
    voice: state.voiceId,
    rate: slow ? 0.55 : Platform.OS === 'ios' ? 0.48 : 0.9,
  });
}

export function stopSpeaking() {
  Speech.stop();
  try {
    voicePlayer?.pause();
  } catch {
    // ignore
  }
}

export function sfx(name: Sfx) {
  if (!state.sound) return;
  void ensureMode();
  try {
    let p = sfxPlayers[name];
    if (!p) {
      p = createAudioPlayer(SFX_SOURCES[name]);
      p.volume = name === 'tap' ? 0.35 : 0.6;
      sfxPlayers[name] = p;
    }
    void p.seekTo(0);
    p.play();
  } catch {
    // ignore
  }
}

export function haptic(kind: 'tap' | 'success' | 'error' | 'heavy') {
  if (!state.haptics || Platform.OS === 'web') return;
  try {
    if (kind === 'tap') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    else if (kind === 'heavy') void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    else void Haptics.notificationAsync(kind === 'success' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error);
  } catch {
    // ignore
  }
}

/** Release players (used when resetting). */
export function releaseAudio() {
  for (const p of Object.values(sfxPlayers)) p?.remove();
  sfxPlayers = {};
  voicePlayer?.remove();
  voicePlayer = null;
}
