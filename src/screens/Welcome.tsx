import React from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { Icon } from '../components/Icon';
import { Chunky, Txt } from '../components/ui';
import { B, BuildingCode } from '../game';
import { PaletteKey, color, font, hard, palette, shadow } from '../theme';
import type { Game } from '../useGame';

const LOGO: { ch: string; bg: string; fg: string; shade: string; rot: string; dy: number }[] = [
  { ch: 'g', bg: color.accent2, fg: '#fff', shade: color.accent2_700, rot: '-6deg', dy: 0 },
  { ch: 'a', bg: color.yellow, fg: color.text, shade: color.yellowShade, rot: '4deg', dy: 6 },
  { ch: 'i', bg: color.accent, fg: '#fff', shade: color.accent700, rot: '-3deg', dy: 0 },
  { ch: 'm', bg: palette.orange.solid, fg: '#fff', shade: palette.orange.shade, rot: '5deg', dy: 4 },
  { ch: 's', bg: palette.green.solid, fg: '#fff', shade: palette.green.shade, rot: '-5deg', dy: 0 },
];

const INTRO: [BuildingCode, PaletteKey, string][] = [
  ['H', 'orange', '-4deg'], ['S', 'yellow', '3deg'], ['P', 'pink', '-2deg'], ['T', 'green', '4deg'],
  ['L', 'cyan', '2deg'], ['M', 'green', '-3deg'], ['F', 'red', '3deg'], ['U', 'purple', '-4deg'],
];

export function Welcome({ game, width, bottomInset }: { game: Game; width: number; bottomInset: number }) {
  const tile = Math.floor((width - 52 - 20 - 30) / 4);
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingTop: 28, paddingHorizontal: 26, paddingBottom: Math.max(34, bottomInset + 12) }}
      >
        <View style={{ direction: 'ltr', flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 10 }}>
          {LOGO.map((l) => (
            <View
              key={l.ch}
              style={{
                width: 56, height: 64, borderRadius: 16, backgroundColor: l.bg, alignItems: 'center', justifyContent: 'center',
                transform: [{ rotate: l.rot }, { translateY: l.dy }], boxShadow: hard(5, l.shade),
              }}
            >
              <Text style={{ fontFamily: font.latin, fontSize: 44, lineHeight: 50, color: l.fg }}>{l.ch}</Text>
            </View>
          ))}
        </View>

        <Txt size={36} weight={700} lh={1.35} center style={{ marginTop: 34 }}>مدينتك تنتظرك يا مؤسِّس!</Txt>
        <Txt size={16} lh={1.7} color={color.n800} center style={{ marginTop: 8 }}>
          ابنِ البيوت والمدارس والمستشفيات والحدائق، واجعل سكان مدينتك سعداء.
        </Txt>

        <View style={{ direction: 'ltr', flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 26, marginHorizontal: 10, marginBottom: 26 }}>
          {INTRO.map(([k, c, rot]) => (
            <View
              key={k}
              style={{
                width: tile, height: tile, borderRadius: 18, backgroundColor: palette[c].solid, alignItems: 'center', justifyContent: 'center',
                transform: [{ rotate: rot }], boxShadow: hard(4, palette[c].shade),
              }}
            >
              <Icon name={B[k].icon} size={34} color={palette[c].on} />
            </View>
          ))}
        </View>

        <View style={{ marginTop: 'auto', backgroundColor: '#fff', borderRadius: 24, padding: 16, boxShadow: shadow.md }}>
          <Txt size={14} weight={700} color={color.n800} style={{ marginBottom: 8 }}>ما اسم مدينتك؟</Txt>
          <TextInput
            value={game.save.name}
            onChangeText={game.setName}
            maxLength={16}
            accessibilityLabel="اسم المدينة"
            returnKeyType="done"
            onSubmitEditing={game.start}
            selectionColor={color.accent}
            style={{
              height: 56, paddingHorizontal: 16, paddingVertical: 0, fontFamily: font[700], fontSize: 22, color: color.text,
              backgroundColor: color.accent100, borderWidth: 2, borderColor: color.accent200, borderRadius: 16,
              textAlign: 'right', writingDirection: 'rtl',
            }}
          />
          <Chunky bg={color.yellow} shade={color.yellowShade} depth={5} radius={18} onPress={game.start} style={{ marginTop: 14, height: 60, gap: 10 }}>
            <Icon name="shovel" size={26} />
            <Txt size={20} weight={700}>لنبدأ البناء!</Txt>
          </Chunky>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
