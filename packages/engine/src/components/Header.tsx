import React from 'react';
import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { IconButton, Txt } from './primitives';

/** Simple header for pushed screens: back/close button + title. */
export function Header({ title, close, right }: { title: string; close?: boolean; right?: React.ReactNode }) {
  const nav = useNavigation();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 6, gap: 4 }}>
      <IconButton name={close ? 'close' : 'chevron-back'} label={close ? 'Close' : 'Back'} onPress={() => nav.goBack()} />
      <Txt variant="h2" style={{ flex: 1 }} numberOfLines={1}>
        {title}
      </Txt>
      {right ?? <View style={{ width: 44 }} />}
    </View>
  );
}
