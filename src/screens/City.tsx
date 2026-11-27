import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, View } from 'react-native';
import { CityMap } from '../components/CityMap';
import { Icon } from '../components/Icon';
import { Chunky, Dot, Tile, Txt, card } from '../components/ui';
import { B, moodIcon } from '../game';
import { color, hard, palette, shadow } from '../theme';
import type { Game } from '../useGame';

function Stat({ flex, children }: { flex: number; children: React.ReactNode }) {
  return (
    <View style={[card(18, shadow.sm), { flex, paddingVertical: 8, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
      {children}
    </View>
  );
}

export function CityHeader({ game }: { game: Game }) {
  const { save, stats, fmt } = game;
  const bar = useRef(new Animated.Value(stats.happiness)).current;
  useEffect(() => {
    Animated.timing(bar, { toValue: stats.happiness, duration: 600, useNativeDriver: false }).start();
  }, [stats.happiness]);

  return (
    <View>
      <View style={{ paddingTop: 4, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <View style={{ flex: 1, minWidth: 0, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Tile size={48} radius={16} bg={color.accent2} shade={color.accent2_700}>
            <Icon name="crownSimple" size={26} color="#fff" />
          </Tile>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt size={12} weight={700} color={color.accent800}>اليوم {fmt(save.day)}<Dot />مشمس</Txt>
            <Txt size={26} weight={700} lh={1.5} numberOfLines={1}>مدينة {save.name}</Txt>
          </View>
        </View>
        <Chunky bg={color.sleep} shade={color.sleepShade} onPress={game.sleep} label="نَم للصباح" style={{ height: 48, paddingHorizontal: 14, gap: 6 }}>
          <Icon name="moonStars" size={22} color="#fff" />
          <Txt size={14} weight={700} color="#fff">نَم</Txt>
        </Chunky>
      </View>

      <View style={{ flexDirection: 'row', gap: 8, paddingTop: 14, paddingHorizontal: 18, paddingBottom: 4 }}>
        <Stat flex={1}>
          <Tile size={32} radius={16} round bg={color.yellow}><Icon name="coins" size={19} /></Tile>
          <View>
            <Txt size={17} weight={700} lh={1.3}>{fmt(save.coins)}</Txt>
            <Txt size={10} color={color.n700}>عملة</Txt>
          </View>
        </Stat>
        <Stat flex={1}>
          <Tile size={32} radius={16} round bg={color.accent}><Icon name="usersThree" size={19} color="#fff" /></Tile>
          <View>
            <Txt size={17} weight={700} lh={1.3}>{fmt(stats.residents)}</Txt>
            <Txt size={10} color={color.n700}>ساكن</Txt>
          </View>
        </Stat>
        <Stat flex={1.25}>
          <Tile size={32} radius={16} round bg={color.accent2}><Icon name={moodIcon(stats.happiness)} size={19} color="#fff" /></Tile>
          <View style={{ flex: 1, minWidth: 0 }} accessibilityLabel={`سعادة المدينة ${fmt(stats.happiness)}٪`}>
            <Txt size={17} weight={700} lh={1.3}>{fmt(stats.happiness)}٪</Txt>
            <View style={{ height: 6, marginTop: 4, backgroundColor: color.accent2_100, borderRadius: 3, overflow: 'hidden' }}>
              <Animated.View
                style={{ height: 6, borderRadius: 3, backgroundColor: color.accent2, width: bar.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) }}
              />
            </View>
          </View>
        </Stat>
      </View>
    </View>
  );
}

export function BuildHeader({ game }: { game: Game }) {
  const { ui, save, fmt } = game;
  return (
    <View style={{ paddingTop: 4, paddingHorizontal: 16, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Pressable
        onPress={game.cancelBuild}
        accessibilityRole="button"
        accessibilityLabel="إلغاء"
        style={[card(16, shadow.sm), { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }]}
      >
        <Icon name="x" size={22} />
      </Pressable>
      <View style={[card(16, shadow.sm), { flex: 1, paddingVertical: 12, paddingHorizontal: 14 }]}>
        <Txt size={16} weight={700} lh={1.4}>{ui.sel ? `اختر أرضاً فارغة لـ${B[ui.sel].name}` : 'اختر مبنى من الأسفل'}</Txt>
      </View>
      <View style={{ height: 48, paddingHorizontal: 12, borderRadius: 16, backgroundColor: color.yellow, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        <Icon name="coins" size={20} />
        <Txt size={16} weight={700}>{fmt(save.coins)}</Txt>
      </View>
    </View>
  );
}

export function CityBody({ game, width }: { game: Game; width: number }) {
  const { save, ui, needs } = game;
  const top = needs[0];
  return (
    <View>
      <CityMap
        width={width}
        grid={save.grid}
        building={ui.building}
        placing={ui.sel}
        showPin={!ui.building && !!top}
        pop={ui.pop}
        onTile={game.tapTile}
      />
      {!ui.building && top && (
        <View style={[card(24, shadow.md), { marginTop: 6, marginHorizontal: 16, padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
          <Tile size={54} radius={18} bg={palette[top.c].solid} shade={palette[top.c].shade}>
            <Txt size={24} weight={700} color="#fff" center>{top.initial}</Txt>
          </Tile>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Txt size={12} weight={700} color={color.accent2_700}>{top.ask}</Txt>
            <Txt size={15} weight={600} lh={1.45} style={{ marginTop: 1 }}>«{top.say}»</Txt>
          </View>
          <Chunky bg={color.yellow} shade={color.yellowShade} onPress={() => game.startBuild(top.b)} style={{ height: 50, paddingHorizontal: 14, gap: 6 }}>
            <Icon name={B[top.b].icon} size={20} />
            <Txt size={15} weight={700}>ابنِ {B[top.b].acc}</Txt>
          </Chunky>
        </View>
      )}
      {!ui.building && !top && (
        <View
          style={{
            marginTop: 6, marginHorizontal: 16, backgroundColor: color.green, borderRadius: 24, padding: 16,
            flexDirection: 'row', alignItems: 'center', gap: 14, boxShadow: hard(5, color.greenShade),
          }}
        >
          <Icon name="confetti" size={40} color="#fff" />
          <Txt size={16} weight={700} lh={1.5} color="#fff" style={{ flex: 1 }}>كل السكان سعداء! نَم للصباح لتستقبل عائلات جديدة.</Txt>
        </View>
      )}
    </View>
  );
}
