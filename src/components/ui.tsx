import React from 'react';
import { Pressable, StyleProp, Text, TextProps, TextStyle, View, ViewStyle } from 'react-native';
import { color, font, hard } from '../theme';

type TxtProps = TextProps & {
  size?: number;
  weight?: 400 | 600 | 700;
  color?: string;
  /** line-height multiplier */
  lh?: number;
  center?: boolean;
  style?: StyleProp<TextStyle>;
};

/** All UI text: Noto Naskh Arabic, RTL. */
export function Txt({ size = 15, weight = 400, color: c = color.text, lh = 1.5, center, style, ...rest }: TxtProps) {
  return (
    <Text
      {...rest}
      style={[
        {
          fontFamily: font[weight],
          fontSize: size,
          lineHeight: Math.round(size * Math.max(lh, 1.3)),
          color: c,
          textAlign: center ? 'center' : 'right',
          writingDirection: 'rtl',
        },
        style,
      ]}
    />
  );
}

type ChunkyProps = {
  bg: string;
  shade: string;
  depth?: number;
  radius?: number;
  onPress: () => void;
  label?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
};

/** "Chunky" button: solid fill with a hard bottom shadow that collapses on press. */
export function Chunky({ bg, shade, depth = 4, radius = 16, onPress, label, style, children }: ChunkyProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        {
          backgroundColor: bg,
          borderRadius: radius,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: hard(pressed ? 1 : depth, shade),
          transform: [{ translateY: pressed ? depth - 1 : 0 }],
        },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
}

type TileProps = {
  size: number;
  radius: number;
  bg: string;
  shade?: string;
  round?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
};

/** Square/round colored tile that holds an icon or an initial. */
export function Tile({ size, radius, bg, shade, round, style, children }: TileProps) {
  return (
    <View
      style={[
        {
          width: size,
          height: size,
          borderRadius: round ? size / 2 : radius,
          backgroundColor: bg,
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        },
        shade ? { boxShadow: hard(4, shade) } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export const card = (radius: number, sh: string): ViewStyle => ({ backgroundColor: '#fff', borderRadius: radius, boxShadow: sh });

/** Separator dot. Set in the Latin face: the Naskh "·" glyph is easily misread as an Arabic zero (٠). */
export const Dot = () => <Text style={{ fontFamily: font.latin }}>{'\u00A0\u00A0·\u00A0\u00A0'}</Text>;
