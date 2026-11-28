import React from 'react';
import { Modal, Pressable, View } from 'react-native';

import { useApp } from '../AppContext';
import type { MascotMood } from '../types';
import { Button, Txt } from './primitives';

/** In-app confirm dialog (consistent on iOS, Android and web). */
export function ConfirmModal({
  visible,
  title,
  body,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel,
  danger,
  mood = 'sad',
  confirmPrimary,
}: {
  visible: boolean;
  title: string;
  body?: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
  mood?: MascotMood;
  /** Show the confirm action as the main (top) button. */
  confirmPrimary?: boolean;
}) {
  const { theme: t, config } = useApp();
  const Mascot = config.Mascot;
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable accessibilityLabel="Close" onPress={onCancel} style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', padding: 24 }}>
        <Pressable
          onPress={() => undefined}
          style={{ backgroundColor: t.colors.surface, borderRadius: 24, padding: 22, gap: 14, alignItems: 'center', width: '100%', maxWidth: 420, alignSelf: 'center' }}
        >
          <Mascot mood={mood} size={96} />
          <Txt variant="h1" center>
            {title}
          </Txt>
          {body ? (
            <Txt muted center>
              {body}
            </Txt>
          ) : null}
          <View style={{ alignSelf: 'stretch', gap: 10, marginTop: 6 }}>
            {confirmPrimary ? (
              <>
                <Button title={confirmLabel} onPress={onConfirm} />
                <Button title={cancelLabel} variant="ghost" onPress={onCancel} />
              </>
            ) : (
              <>
                <Button title={cancelLabel} onPress={onCancel} />
                <Button title={confirmLabel} variant={danger ? 'ghost' : 'secondary'} color={danger ? t.colors.danger : undefined} onPress={onConfirm} />
              </>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}
