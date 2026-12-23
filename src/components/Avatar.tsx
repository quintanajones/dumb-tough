import React from 'react';
import { Image, View } from 'react-native';
import { photoSource } from '../defaultMembers';
import { colors } from './ui';

export function Avatar({ photo, size, border = colors.text }: { photo: string; size: number; border?: string }) {
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 2, borderColor: border, overflow: 'hidden', backgroundColor: colors.line }}>
      {photo ? <Image source={photoSource(photo)} style={{ width: '100%', height: '100%' }} /> : null}
    </View>
  );
}
