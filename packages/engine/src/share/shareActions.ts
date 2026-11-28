import { Platform, Share } from 'react-native';
import * as Sharing from 'expo-sharing';
import { captureRef } from 'react-native-view-shot';

/**
 * Shares a rendered card as an image (falls back to plain text on web or on failure).
 * Returns true when a share sheet was shown.
 */
export async function shareCard(target: unknown, message: string): Promise<boolean> {
  if (Platform.OS !== 'web' && target) {
    try {
      const uri = await captureRef(target as Parameters<typeof captureRef>[0], { format: 'png', quality: 1, result: 'tmpfile' });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'image/png', UTI: 'public.png', dialogTitle: message });
        return true;
      }
    } catch {
      // fall back to text
    }
  }
  return shareText(message);
}

export async function shareText(message: string): Promise<boolean> {
  try {
    if (Platform.OS === 'web') {
      const nav = (globalThis as { navigator?: { share?: (d: { text: string }) => Promise<void>; clipboard?: { writeText: (t: string) => Promise<void> } } }).navigator;
      if (nav?.share) {
        await nav.share({ text: message });
        return true;
      }
      if (nav?.clipboard) {
        await nav.clipboard.writeText(message);
        return true;
      }
      return false;
    }
    const res = await Share.share({ message });
    return res.action !== Share.dismissedAction;
  } catch {
    return false;
  }
}
