// Newspaper, Residents and Achievements tabs.
import React from 'react';
import { Pressable, View } from 'react-native';
import Svg, { Circle, Defs, Pattern, Rect } from 'react-native-svg';
import { Icon } from '../components/Icon';
import { Chunky, Dot, Tile, Txt, card } from '../components/ui';
import { B, goodNews, moodIcon, people, trophies } from '../game';
import { color, hard, palette, shadow } from '../theme';
import type { Game } from '../useGame';

export function Paper({ game }: { game: Game }) {
  const { save, stats, needs, fmt } = game;
  const top = needs[0];
  const day = fmt(save.day);
  const lead = top
    ? { kicker: top.kicker, headline: top.headline, body: top.body, art: palette[B[top.b].c].solid, icon: B[top.b].icon }
    : {
        kicker: 'خبر سعيد', headline: `${save.name} أسعد مدينة في البلاد!`,
        body: 'كل السكان راضون اليوم. يقول جدو عبدالعزيز: «لم أرَ مدينة أجمل من هذه».', art: color.green, icon: 'confetti' as const,
      };
  return (
    <View style={{ paddingTop: 6, paddingHorizontal: 16 }}>
      <View style={{ backgroundColor: color.bg, borderRadius: 24, paddingTop: 18, paddingHorizontal: 18, paddingBottom: 20, boxShadow: shadow.md }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <Txt size={34} weight={700} lh={1.3} numberOfLines={1} adjustsFontSizeToFit style={{ flex: 1 }}>جريدة {save.name}</Txt>
          <Tile size={44} radius={22} round bg={color.yellow}><Icon name="sun" size={26} /></Tile>
        </View>
        <View
          style={{
            flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6, marginTop: 6,
            borderTopWidth: 3, borderBottomWidth: 1, borderColor: color.text,
          }}
        >
          <Txt size={12} weight={700} color={color.n800}>العدد {day}</Txt>
          <Txt size={12} weight={700} color={color.n800}>صباح اليوم {day}</Txt>
          <Txt size={12} weight={700} color={color.n800}>مشمس</Txt>
        </View>

        <View style={{ marginTop: 16, height: 130, borderRadius: 18, backgroundColor: lead.art, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
          <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }}>
            <Defs>
              <Pattern id="screen" width={7} height={7} patternUnits="userSpaceOnUse">
                <Circle cx={3.5} cy={3.5} r={1.5} fill="rgba(255,255,255,0.35)" />
              </Pattern>
            </Defs>
            <Rect width="100%" height="100%" fill="url(#screen)" />
          </Svg>
          <Icon name={lead.icon} size={78} color="#fff" />
        </View>

        <View style={{ alignSelf: 'flex-start', marginTop: 14, paddingVertical: 4, paddingHorizontal: 12, borderRadius: 999, backgroundColor: color.accent2 }}>
          <Txt size={12} weight={700} color="#fff">{lead.kicker}</Txt>
        </View>
        <Txt size={27} weight={700} lh={1.35} style={{ marginTop: 8, marginBottom: 4 }}>{lead.headline}</Txt>
        <Txt size={15} lh={1.7} color={color.n800}>{lead.body}</Txt>
        {top && (
          <Chunky bg={color.yellow} shade={color.yellowShade} depth={5} radius={18} onPress={() => game.startBuild(top.b)} style={{ marginTop: 14, height: 56, gap: 8 }}>
            <Icon name={B[top.b].icon} size={22} />
            <Txt size={17} weight={700}>ابنِ {B[top.b].acc}<Dot />{fmt(B[top.b].cost)} عملة</Txt>
          </Chunky>
        )}
      </View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <View style={{ flex: 1, backgroundColor: color.green, borderRadius: 22, padding: 14, boxShadow: hard(4, color.greenShade), alignItems: 'flex-start' }}>
          <Icon name="sparkle" size={26} color="#fff" />
          <Txt size={12} weight={700} color="#fff" style={{ opacity: 0.9, marginTop: 4 }}>أخبار سعيدة</Txt>
          <Txt size={15} weight={700} lh={1.45} color="#fff" style={{ marginTop: 2 }}>{goodNews(save.lastBuilt)}</Txt>
        </View>
        <View style={{ flex: 1, backgroundColor: color.accent2, borderRadius: 22, padding: 14, boxShadow: hard(4, color.accent2_700), alignItems: 'flex-start' }}>
          <Icon name={moodIcon(stats.happiness)} size={26} color="#fff" />
          <Txt size={12} weight={700} color="#fff" style={{ opacity: 0.9, marginTop: 4 }}>سعادة المدينة</Txt>
          <Txt size={44} weight={700} lh={1.3} color="#fff" style={{ marginTop: 4 }}>{fmt(stats.happiness)}٪</Txt>
        </View>
      </View>

      {needs.length > 1 && (
        <>
          <Txt size={14} weight={700} style={{ marginTop: 20, marginHorizontal: 4, marginBottom: 8 }}>أخبار أخرى</Txt>
          <View style={{ gap: 8 }}>
            {needs.slice(1).map((n) => {
              const sw = palette[B[n.b].c];
              return (
                <Pressable
                  key={n.b}
                  onPress={() => game.startBuild(n.b)}
                  accessibilityRole="button"
                  style={[card(18, shadow.sm), { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, paddingHorizontal: 12, minHeight: 60 }]}
                >
                  <Tile size={42} radius={14} bg={sw.solid}><Icon name={B[n.b].icon} size={24} color={sw.on} /></Tile>
                  <Txt size={15} weight={700} lh={1.4} style={{ flex: 1 }}>{n.headline}</Txt>
                  <Icon name="caretLeft" size={18} color={color.accent} />
                </Pressable>
              );
            })}
          </View>
        </>
      )}
    </View>
  );
}

export function People({ game }: { game: Game }) {
  const list = people(game.stats, game.save.waiting);
  return (
    <View>
      <View style={{ paddingTop: 8, paddingHorizontal: 20 }}>
        <Txt size={30} weight={700}>السكان وأمنياتهم</Txt>
        <Txt size={14} color={color.n800} style={{ marginTop: 2 }}>حقّق أمنية كل ساكن لترتفع سعادة المدينة.</Txt>
      </View>
      <View style={{ paddingTop: 14, paddingHorizontal: 16, gap: 10 }}>
        {list.map((p) => (
          <View key={p.name} style={[card(22, shadow.sm), { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }]}>
            <Tile size={54} radius={18} bg={palette[p.c].solid} shade={palette[p.c].shade}>
              <Txt size={23} weight={700} color="#fff" center>{p.initial}</Txt>
            </Tile>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Txt size={17} weight={700}>{p.name}</Txt>
              <Txt size={13} lh={1.45} color={color.n800}>{p.line}</Txt>
            </View>
            <View
              style={{
                height: 30, paddingHorizontal: 10, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4,
                backgroundColor: p.ok ? palette.green.tint : palette.pink.tint,
              }}
            >
              <Icon name={p.ok ? 'smiley' : 'smileySad'} weight="fill" size={16} color={p.ok ? color.greenText : color.accent2_700} />
              <Txt size={12} weight={700} color={p.ok ? color.greenText : color.accent2_700}>{p.ok ? 'سعيد' : 'يتمنى'}</Txt>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

export function Me({ game, onReset }: { game: Game; onReset: () => void }) {
  const list = trophies(game.stats, game.save.built, game.save.day);
  return (
    <View>
      <View style={{ paddingTop: 8, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <View>
          <Txt size={30} weight={700}>إنجازاتي</Txt>
          <Txt size={14} color={color.n800} style={{ marginTop: 2 }}>
            {game.fmt(list.filter((t) => t.ok).length)} من {game.fmt(list.length)} أوسمة
          </Txt>
        </View>
        <Icon name="trophy" size={48} color={color.yellow} />
      </View>
      <View style={{ paddingTop: 14, paddingHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {list.map((t) => {
          const sw = palette[t.c];
          return (
            <View
              key={t.name}
              style={{
                width: '48%', flexGrow: 1, borderRadius: 22, paddingVertical: 16, paddingHorizontal: 14, alignItems: 'center', gap: 6,
                backgroundColor: t.ok ? sw.solid : '#fff', boxShadow: t.ok ? hard(5, sw.shade) : shadow.sm,
              }}
            >
              <Tile size={60} radius={30} round bg={t.ok ? 'rgba(255,255,255,0.3)' : color.n200}>
                <Icon name={t.ok ? t.icon : 'lockSimple'} size={32} color={t.ok ? sw.on : color.n600} />
              </Tile>
              <Txt size={16} weight={700} lh={1.3} center color={t.ok ? sw.on : color.n700}>{t.name}</Txt>
              <Txt size={12} center color={t.ok ? sw.on : color.n700} style={{ opacity: 0.85 }}>
                {t.ok ? t.desc : <>لم يُفتح بعد<Dot />{t.desc}</>}
              </Txt>
            </View>
          );
        })}
      </View>
      <View style={{ paddingTop: 22, paddingHorizontal: 16, alignItems: 'center' }}>
        <Pressable
          onPress={onReset}
          accessibilityRole="button"
          style={[card(16, shadow.sm), { height: 46, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 6 }]}
        >
          <Icon name="arrowCounterClockwise" size={18} />
          <Txt size={14} weight={700}>ابدأ مدينة جديدة</Txt>
        </Pressable>
      </View>
    </View>
  );
}
