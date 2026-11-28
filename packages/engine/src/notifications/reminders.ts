import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';

import { addDays, dayKey, parseDay } from '../logic/dates';

let handlerSet = false;
const CHANNEL = 'daily-reminder';

export function setupNotificationHandler() {
  if (handlerSet || Platform.OS === 'web') return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function notificationsGranted(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const s = await Notifications.getPermissionsAsync();
    return s.granted;
  } catch {
    return false;
  }
}

/** Asks for permission. Only call after the learner taps "Turn on reminders". */
export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const current = await Notifications.getPermissionsAsync();
    if (current.granted) return true;
    if (!current.canAskAgain) return false;
    const res = await Notifications.requestPermissionsAsync({
      ios: { allowAlert: true, allowSound: true, allowBadge: false },
    });
    return res.granted;
  } catch {
    return false;
  }
}

export interface ReminderPlan {
  enabled: boolean;
  hour: number;
  minute: number;
  title: string;
  bodies: string[];
  /** Skip today's reminder (already practiced). */
  doneToday: boolean;
  streak: number;
  name: string;
}

function fill(template: string, plan: ReminderPlan): string {
  return template
    .replace(/\{streak\}/g, String(plan.streak))
    .replace(/\{name\}/g, plan.name || 'friend')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * One reminder per day for the next 7 days, each with different copy.
 * Re-run on launch, after each lesson and when settings change, so a day you
 * already practiced never gets a nag.
 */
export async function scheduleReminders(plan: ReminderPlan): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!plan.enabled || !(await notificationsGranted())) return;
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync(CHANNEL, {
        name: 'Daily reminder',
        importance: Notifications.AndroidImportance.DEFAULT,
      });
    }
    const now = new Date();
    const today = dayKey(now);
    for (let i = 0; i < 7; i++) {
      const date = parseDay(addDays(today, i));
      date.setHours(plan.hour, plan.minute, 0, 0);
      if (i === 0 && (plan.doneToday || date.getTime() <= now.getTime())) continue;
      const dayIndex = Math.floor(date.getTime() / 86_400_000);
      const body = plan.bodies.length ? plan.bodies[dayIndex % plan.bodies.length] : 'Time for a quick lesson!';
      await Notifications.scheduleNotificationAsync({
        content: { title: plan.title, body: fill(body, plan) },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date, channelId: CHANNEL },
      });
    }
  } catch {
    // Scheduling is best-effort; never block the app on it.
  }
}

export async function cancelReminders() {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
  } catch {
    // ignore
  }
}

export function formatTime(hour: number, minute: number): string {
  const h12 = ((hour + 11) % 12) + 1;
  const ampm = hour < 12 ? 'AM' : 'PM';
  return `${h12}:${String(minute).padStart(2, '0')} ${ampm}`;
}
