import React from 'react';
import { View } from 'react-native';
import { IconButton, Txt } from '@langapps/engine';

/** Close button and title row shared by the practice tools. */
export function ToolHeader({ title, onClose, onBack }: { title: string; onClose: () => void; onBack?: () => void }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, paddingTop: 4 }}>
      {onBack ? <IconButton name="chevron-back" label="Back" onPress={onBack} /> : <IconButton name="close" label="Close" onPress={onClose} />}
      <Txt variant="h2" numberOfLines={1} style={{ flex: 1 }}>
        {title}
      </Txt>
      {onBack ? <IconButton name="close" label="Close" onPress={onClose} /> : null}
    </View>
  );
}
