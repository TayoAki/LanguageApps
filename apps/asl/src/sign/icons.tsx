import React from 'react';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';

/** Small hand-built icons for the rows of a sign card. */
export type RowIcon = 'handshape' | 'location' | 'movement' | 'palm' | 'face' | 'memory';

export function SignIcon({ name, size = 18, color }: { name: RowIcon; size?: number; color: string }) {
  switch (name) {
    case 'handshape':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Rect x={6.2} y={4.2} width={3} height={9} rx={1.5} fill={color} />
          <Rect x={9.6} y={2.4} width={3} height={10} rx={1.5} fill={color} />
          <Rect x={13} y={3.4} width={3} height={9.4} rx={1.5} fill={color} />
          <Rect x={16.4} y={5.8} width={2.7} height={7.4} rx={1.35} fill={color} />
          <Rect x={6.2} y={10} width={12.9} height={11} rx={5} fill={color} />
          <Path d="M 7 15.5 Q 3.2 13.5 3.4 10 Q 4.6 9.2 6.6 11.4 Z" fill={color} />
        </Svg>
      );
    case 'location':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 2 C7.9 2 5 5 5 9 C5 14 12 22 12 22 C12 22 19 14 19 9 C19 5 16.1 2 12 2 Z" fill={color} />
          <Circle cx={12} cy={9} r={2.7} fill="#FFFFFF" />
        </Svg>
      );
    case 'movement':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M 4.5 19 Q 4.5 8 14.5 8" fill="none" stroke={color} strokeWidth={2.8} strokeLinecap="round" />
          <Polygon points="14,3.2 20.5,8 14,12.8" fill={color} />
        </Svg>
      );
    case 'palm':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={8.6} fill="none" stroke={color} strokeWidth={2.4} />
          <Polygon points="12,5.6 14.6,12 12,18.4 9.4,12" fill={color} />
        </Svg>
      );
    case 'face':
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Circle cx={12} cy={12} r={8.8} fill="none" stroke={color} strokeWidth={2.4} />
          <Circle cx={9} cy={10} r={1.4} fill={color} />
          <Circle cx={15} cy={10} r={1.4} fill={color} />
          <Path d="M 8.2 14 Q 12 17.6 15.8 14" fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" />
        </Svg>
      );
    case 'memory':
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24">
          <Path d="M12 2.5 C8 2.5 5.4 5.4 5.4 9 C5.4 11.6 6.8 13.2 8.2 14.6 C8.9 15.3 9.2 16 9.2 17 L14.8 17 C14.8 16 15.1 15.3 15.8 14.6 C17.2 13.2 18.6 11.6 18.6 9 C18.6 5.4 16 2.5 12 2.5 Z" fill={color} />
          <Rect x={9.2} y={18.4} width={5.6} height={1.8} rx={0.9} fill={color} />
          <Rect x={10} y={21} width={4} height={1.6} rx={0.8} fill={color} />
        </Svg>
      );
  }
}
