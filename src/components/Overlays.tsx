// Bottom navigation, build sheet, info sheet, toast, morning summary and parent gate.
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, Modal, Pressable, ScrollView, View } from 'react-native';
import { B, BUILDING_CODES, CATS, Tab, ar } from '../game';
import { color, hard, palette, shadow } from '../theme';
import type { Game } from '../useGame';
import { Icon, IconName } from './Icon';
import { Chunky, Tile, Txt, card } from './ui';

/** Horizontal scroller that starts from the right (RTL) on every platform. */
function HScroll({ children, pad }: { children: React.ReactNode[]; pad: number }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ transform: [{ scaleX: -1 }], flexGrow: 0, direction: 'ltr' }}
      contentContainerStyle={{ direction: 'ltr', flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 6, gap: pad }}
    >
      {React.Children.map(children, (c) => (
        <View style={{ transform: [{ scaleX: -1 }], direction: 'rtl' }}>{c}</View>
      ))}
    </ScrollView>
  );
}

export function BottomNav({ game, bottom }: { game: Game; bottom: number }) {
  const { save } = game;
  const tabBtn = (tab: Tab, label: string, icon: IconName, badge = false) => {
    const on = save.tab === tab;
    const c = on ? color.accent700 : color.n700;
    return (
      <Pressable
        onPress={() => game.go(tab)}
        accessibilityRole="tab"
        accessibilityState={{ selected: on }}
        style={{ flex: 1, height: 58, marginHorizontal: 2, borderRadius: 18, backgroundColor: on ? color.accent100 : 'transparent', alignItems: 'center', justifyContent: 'center', gap: 1 }}
      >
        <Icon name={icon} size={26} color={c} />
        <Txt size={11} weight={700} color={c} center>{label}</Txt>
        {badge && (
          <View style={{ position: 'absolute', top: 6, left: '50%', marginLeft: -20, width: 12, height: 12, borderRadius: 6, backgroundColor: color.accent2, borderWidth: 2, borderColor: '#fff' }} />
        )}
      </Pressable>
    );
  };
  return (
    <View
      style={[card(26, shadow.lg), { position: 'absolute', bottom, left: 12, right: 12, height: 74, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 6 }]}
    >
      {tabBtn('city', 'المدينة', 'mapTrifold')}
      {tabBtn('people', 'السكان', 'usersThree')}
      <View style={{ flex: 1, alignItems: 'center' }}>
        <Pressable
          onPress={() => game.startBuild()}
          accessibilityRole="button"
          accessibilityLabel="ابنِ"
          style={({ pressed }) => ({
            width: 66, height: 66, marginTop: -34, borderWidth: 4, borderColor: '#fff', borderRadius: 22, backgroundColor: color.accent2,
            alignItems: 'center', justifyContent: 'center',
            boxShadow: `${hard(pressed ? 2 : 5, color.accent2_700)}, ${shadow.md}`,
            transform: [{ translateY: pressed ? 3 : 0 }, { rotate: pressed ? '0deg' : '-4deg' }],
          })}
        >
          <Icon name="hammer" size={32} color="#fff" />
        </Pressable>
        <Txt size={11} weight={700} color={color.accent2_700} center style={{ marginTop: 4 }}>ابنِ</Txt>
      </View>
      {tabBtn('paper', 'الجريدة', 'newspaper', !save.paperRead && save.tab !== 'paper')}
      {tabBtn('me', 'إنجازاتي', 'trophy')}
    </View>
  );
}

export function BuildSheet({ game, bottomInset }: { game: Game; bottomInset: number }) {
  const { ui, save, stats } = game;
  const codes = BUILDING_CODES.filter((k) => ui.cat === 'all' || B[k].cat === ui.cat);
  return (
    <View
      style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: '#fff', boxShadow: shadow.lg,
        paddingTop: 10, paddingBottom: Math.max(26, bottomInset + 10), borderTopLeftRadius: 30, borderTopRightRadius: 30,
      }}
    >
      <View style={{ width: 44, height: 5, borderRadius: 3, backgroundColor: color.n300, alignSelf: 'center', marginBottom: 12 }} />
      <HScroll pad={6}>
        {CATS.map((c) => {
          const on = ui.cat === c.key, sw = palette[c.c];
          return (
            <Pressable
              key={c.key}
              onPress={() => game.setCat(c.key)}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              style={{ height: 40, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 999, backgroundColor: on ? sw.solid : sw.tint }}
            >
              <Icon name={c.icon} size={16} color={on ? sw.on : color.text} />
              <Txt size={14} weight={700} color={on ? sw.on : color.text}>{c.label}</Txt>
            </Pressable>
          );
        })}
      </HScroll>
      <View style={{ height: 2 }} />
      <View>
        <HScroll pad={10}>
          {codes.map((k) => {
            const b = B[k], sw = palette[b.c];
            const locked = !!b.unlock && stats.residents < b.unlock;
            const sel = ui.sel === k;
            return (
              <Pressable
                key={k}
                onPress={() => !locked && game.select(k)}
                accessibilityRole="button"
                accessibilityState={{ selected: sel, disabled: locked }}
                accessibilityLabel={`${b.name}، ${ar(b.cost)} عملة`}
                style={{
                  width: 138, borderRadius: 22, padding: 12, gap: 5, alignItems: 'flex-start',
                  backgroundColor: locked ? color.n100 : sw.tint,
                  borderWidth: 3, borderColor: sel ? sw.solid : 'transparent',
                  opacity: locked ? 0.55 : save.coins < b.cost ? 0.6 : 1,
                  transform: [{ translateY: sel ? -4 : 0 }],
                }}
              >
                <Tile size={50} radius={16} bg={locked ? color.n400 : sw.solid} shade={locked ? color.n600 : sw.shade}>
                  <Icon name={locked ? 'lockSimple' : b.icon} size={30} color={locked ? '#fff' : sw.on} />
                </Tile>
                <Txt size={17} weight={700} style={{ marginTop: 4 }}>{b.name}</Txt>
                <Txt size={12} lh={1.4} color={color.n800} style={{ minHeight: 34 }}>
                  {locked ? `تُفتح عند ${ar(b.unlock!)} ساكن` : b.desc}
                </Txt>
                <View style={{ height: 28, paddingHorizontal: 10, borderRadius: 999, backgroundColor: '#fff', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icon name="coins" size={14} color={color.yellowShade} />
                  <Txt size={14} weight={700}>{ar(b.cost)}</Txt>
                </View>
              </Pressable>
            );
          })}
        </HScroll>
      </View>
    </View>
  );
}

export function InfoSheet({ game, bottom }: { game: Game; bottom: number }) {
  const b = B[game.ui.info!], sw = palette[b.c];
  return (
    <View style={[card(24, shadow.lg), { position: 'absolute', left: 14, right: 14, bottom, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 14 }]}>
      <Tile size={58} radius={18} bg={sw.solid} shade={sw.shade}><Icon name={b.icon} size={32} color={sw.on} /></Tile>
      <View style={{ flex: 1 }}>
        <Txt size={18} weight={700}>{b.name}</Txt>
        <Txt size={14} lh={1.45} color={color.n800}>{b.desc}</Txt>
      </View>
      <Pressable
        onPress={game.closeInfo}
        accessibilityRole="button"
        accessibilityLabel="إغلاق"
        style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: color.n200, alignItems: 'center', justifyContent: 'center' }}
      >
        <Icon name="x" size={20} />
      </Pressable>
    </View>
  );
}

export function Toast({ toast, top }: { toast: Game['ui']['toast']; top: number }) {
  const a = useRef(new Animated.Value(0)).current;
  const [shown, setShown] = useState(toast);
  useEffect(() => {
    if (toast) setShown(toast);
    Animated.timing(a, { toValue: toast ? 1 : 0, duration: toast ? 350 : 250, easing: toast ? Easing.bezier(0.3, 1.5, 0.5, 1) : Easing.ease, useNativeDriver: true }).start();
  }, [toast]);
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={{
        position: 'absolute', left: 18, right: 18, top, backgroundColor: color.green, borderRadius: 20, paddingVertical: 12, paddingHorizontal: 14,
        flexDirection: 'row', alignItems: 'center', gap: 10, boxShadow: `${hard(5, color.greenShade)}, ${shadow.lg}`,
        opacity: a.interpolate({ inputRange: [0, 1], outputRange: [0, 1], extrapolate: 'clamp' }),
        transform: [
          { translateY: a.interpolate({ inputRange: [0, 1], outputRange: [-20, 0] }) },
          { scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1] }) },
        ],
      }}
    >
      {shown && <Icon name={shown.icon} size={26} color="#fff" />}
      <Txt size={15} weight={700} lh={1.4} color="#fff" style={{ flex: 1 }}>{shown?.text}</Txt>
    </Animated.View>
  );
}

export function Morning({ game, top, bottom }: { game: Game; top: number; bottom: number }) {
  const night = game.ui.night!;
  const row = (icon: IconName, bg: string, fg: string, value: number, label: string) => (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: 'rgba(255,255,255,0.95)', borderRadius: 22, padding: 14 }}>
      <Tile size={52} radius={16} bg={bg}><Icon name={icon} size={30} color={fg} /></Tile>
      <View>
        <Txt size={30} weight={700} lh={1.3}>{'‏+' + ar(value)}</Txt>
        <Txt size={13} color={color.n800}>{label}</Txt>
      </View>
    </View>
  );
  return (
    <LinearGradient
      colors={[color.night1, color.night2, color.night3]}
      locations={[0, 0.55, 1]}
      style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, paddingTop: top + 50, paddingHorizontal: 24, paddingBottom: Math.max(36, bottom + 16) }}
    >
      <Tile
        size={90} radius={45} round bg={color.yellow}
        style={{ alignSelf: 'flex-start', boxShadow: '0px 0px 0px 14px rgba(255,255,255,0.18), 0px 0px 0px 30px rgba(255,255,255,0.08)' }}
      >
        <Icon name="sun" size={54} color={color.sunIcon} />
      </Tile>
      <Txt size={16} weight={700} color="#fff" style={{ marginTop: 34, opacity: 0.9 }}>صباح الخير!</Txt>
      <Txt size={46} weight={700} lh={1.3} color="#fff">اليوم {ar(game.save.day)}</Txt>
      <View style={{ gap: 12, marginTop: 28 }}>
        {row('coins', color.yellow, color.text, night.income, 'عملة جمعتها مدينتك أمس')}
        {row('train', color.accent, '#fff', night.arrivals, 'عائلات جديدة وصلت بالقطار')}
      </View>
      <Chunky bg="#fff" shade="rgba(0,0,0,0.15)" depth={5} radius={18} onPress={game.readPaper} style={{ marginTop: 'auto', height: 60, gap: 10 }}>
        <Icon name="newspaper" size={24} color={color.accent2} />
        <Txt size={18} weight={700}>اقرأ جريدة الصباح</Txt>
      </Chunky>
    </LinearGradient>
  );
}

/** Simple grown-ups check in front of destructive actions (kids-category requirement). */
export function ParentGate({ visible, onPass, onClose }: { visible: boolean; onPass: () => void; onClose: () => void }) {
  const q = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 4), b = 6 + Math.floor(Math.random() * 4);
    const right = a * b;
    const opts = [right, right + a, right - b].sort(() => Math.random() - 0.5);
    return { a, b, right, opts };
  }, [visible]);
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, direction: 'rtl', backgroundColor: 'rgba(32,30,29,0.55)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
        <View style={[card(24, shadow.lg), { width: '100%', maxWidth: 340, padding: 20 }]}>
          <Txt size={12} weight={700} color={color.accent2_700}>للكبار فقط</Txt>
          <Txt size={22} weight={700} lh={1.4}>هل تريد بدء مدينة جديدة؟</Txt>
          <Txt size={14} lh={1.6} color={color.n800} style={{ marginTop: 4 }}>
            ستُحذف المدينة الحالية نهائياً. للمتابعة، اختر ناتج {ar(q.a)} × {ar(q.b)}.
          </Txt>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
            {q.opts.map((o) => (
              <Chunky key={o} bg={color.accent100} shade={color.accent200} onPress={o === q.right ? onPass : onClose} style={{ flex: 1, height: 52 }}>
                <Txt size={20} weight={700}>{ar(o)}</Txt>
              </Chunky>
            ))}
          </View>
          <Pressable onPress={onClose} accessibilityRole="button" style={{ marginTop: 14, height: 44, alignItems: 'center', justifyContent: 'center' }}>
            <Txt size={15} weight={700} color={color.n700}>إلغاء</Txt>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
