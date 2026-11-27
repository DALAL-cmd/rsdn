// Game rules and copy, ported from the prototype's `class Component`.
import type { PaletteKey } from './theme';
import type { IconName } from './components/Icon';

export const START_COINS = 600;
export const ECONOMY = 1;
export const DEFAULT_NAME = 'رواند';
export const COLS = 6;
export const ROWS = 7;

const DIGITS = '٠١٢٣٤٥٦٧٨٩';
/** Arabic-Indic digits with thousands separators (matches toLocaleString('ar-EG')). */
export const ar = (n: number) =>
  String(Math.round(n))
    .replace(/\B(?=(\d{3})+(?!\d))/g, '٬')
    .replace(/\d/g, (d) => DIGITS[+d]);

export type BuildingCode = 'H' | 'S' | 'L' | 'U' | 'P' | 'F' | 'T' | 'M';
export type TileCode = BuildingCode | 'R' | 'G' | 'E' | 'W';
export type Category = 'homes' | 'learn' | 'health' | 'fun';
export type Tab = 'city' | 'people' | 'paper' | 'me';

export type Building = {
  name: string;
  /** accusative form, used in CTAs */
  acc: string;
  fem: boolean;
  cost: number;
  icon: IconName;
  desc: string;
  cat: Category;
  c: PaletteKey;
  /** extruded height on the map (parks are flat) */
  h?: number;
  /** residents required to unlock */
  unlock?: number;
};

export const B: Record<BuildingCode, Building> = {
  H: { name: 'بيت', acc: 'بيتاً', fem: false, cost: 100, icon: 'house', desc: 'بيت لعائلة من ٤ سكان', cat: 'homes', c: 'orange', h: 22 },
  S: { name: 'مدرسة', acc: 'مدرسة', fem: true, cost: 300, icon: 'graduationCap', desc: 'مقاعد لـ١٠ أطفال', cat: 'learn', c: 'yellow', h: 30 },
  L: { name: 'مكتبة', acc: 'مكتبة', fem: true, cost: 180, icon: 'books', desc: 'قصص للجميع، تزيد السعادة', cat: 'learn', c: 'cyan', h: 24 },
  U: { name: 'جامعة', acc: 'جامعة', fem: true, cost: 600, icon: 'student', desc: 'للكبار الذين يحبون التعلم', cat: 'learn', unlock: 100, c: 'purple', h: 42 },
  P: { name: 'مستشفى', acc: 'مستشفى', fem: false, cost: 400, icon: 'firstAid', desc: 'أطباء لـ٢٠ ساكناً', cat: 'health', c: 'pink', h: 36 },
  F: { name: 'مركز إطفاء', acc: 'مركز إطفاء', fem: false, cost: 350, icon: 'fireTruck', desc: 'يحمي البيوت ويطمئن الجميع', cat: 'health', c: 'red', h: 26 },
  T: { name: 'حديقة', acc: 'حديقة', fem: true, cost: 80, icon: 'tree', desc: 'مكان للعب يُسعد الجيران', cat: 'fun', c: 'green' },
  M: { name: 'سوق', acc: 'سوقاً', fem: false, cost: 250, icon: 'storefront', desc: '+٣٠ عملة كل يوم', cat: 'fun', c: 'green', h: 18 },
};

export const BUILDING_CODES = Object.keys(B) as BuildingCode[];
export const isBuilding = (c: TileCode): c is BuildingCode => c in B;
export const buildable = (c: TileCode) => c === 'G' || c === 'E';

export const TILE_LABELS: Record<'R' | 'G' | 'E' | 'W', string> = { R: 'شارع', G: 'عشب', E: 'أرض فارغة', W: 'بحيرة' };

export const CATS: { key: 'all' | Category; label: string; icon: IconName; c: PaletteKey }[] = [
  { key: 'all', label: 'الكل', icon: 'squaresFour', c: 'cyan' },
  { key: 'homes', label: 'بيوت', icon: 'house', c: 'orange' },
  { key: 'learn', label: 'تعليم', icon: 'graduationCap', c: 'yellow' },
  { key: 'health', label: 'صحة وأمان', icon: 'firstAid', c: 'pink' },
  { key: 'fun', label: 'ترفيه وتجارة', icon: 'tree', c: 'green' },
];

const BASE = 'HHRGTTHSRHHGRRRRRRGHRPEGTHRHHEWWRGTHWWREGG'.split('') as TileCode[];
/** Tile that carries the "!" request pin while there is an open need. */
export const PIN_TILE = 25;

/** Persisted save data. */
export type Save = {
  started: boolean;
  name: string;
  grid: TileCode[];
  coins: number;
  day: number;
  waiting: number;
  built: number;
  lastBuilt: BuildingCode | null;
  tab: Tab;
  paperRead: boolean;
};

export const fresh = (coins = START_COINS): Save => ({
  started: false,
  name: DEFAULT_NAME,
  grid: BASE.slice(),
  coins,
  day: 1,
  waiting: 1,
  built: 0,
  lastBuilt: null,
  tab: 'city',
  paperRead: false,
});

export type Stats = ReturnType<typeof stats>;

export function stats(grid: TileCode[], waiting: number) {
  const c = (k: TileCode) => grid.filter((x) => x === k).length;
  const houses = c('H'), schools = c('S'), hosp = c('P'), parks = c('T'), libs = c('L'), markets = c('M'), fire = c('F'), uni = c('U');
  const residents = houses * 4;
  const kids = Math.round(residents * 0.3);
  const seats = schools * 10;
  const care = hosp * 20;
  let h =
    40 +
    (kids ? Math.min(20, (20 * seats) / kids) : 20) +
    (residents ? Math.min(20, (20 * care) / residents) : 20) +
    Math.min(15, parks * 3 + libs * 3) +
    Math.min(6, fire * 3) +
    markets * 2 +
    uni * 3 -
    waiting * 5;
  h = Math.max(0, Math.min(100, Math.round(h)));
  return {
    houses, schools, hosp, parks, libs, markets, fire, uni, residents, kids, seats, care,
    happiness: h,
    income: Math.round((residents * 5 + markets * 30) * ECONOMY),
  };
}

export type Need = {
  b: BuildingCode;
  c: PaletteKey;
  ask: string;
  initial: string;
  say: string;
  kicker: string;
  headline: string;
  body: string;
};

/** Ordered: the first need is the lead story / request card / map pin. */
export function needs(s: Stats, waiting: number): Need[] {
  const n: Need[] = [];
  const w = waiting;
  if (w > 0)
    n.push({
      b: 'H', c: 'orange', ask: 'أم رازن تطلب مساعدتك', initial: 'ر', say: 'وصلنا بالقطار ولا نجد بيتاً نسكن فيه!', kicker: 'خبر عاجل',
      headline: w === 1 ? 'عائلة جديدة وصلت ولا تجد بيتاً!' : w === 2 ? 'عائلتان وصلتا ولا تجدان بيتاً!' : `${ar(w)} عائلات وصلت ولا تجد بيتاً!`,
      body: 'ينامون الليلة في محطة القطار. تقول أم رازن: «نحب مدينتكم، ونريد أن نبقى».',
    });
  if (s.kids > s.seats)
    n.push({
      b: 'S', c: 'cyan', ask: 'راسم يطلب مساعدتك', initial: 'ر', say: 'أمشي كل يوم إلى مدرسة بعيدة جداً!', kicker: 'تعليم',
      headline: 'أطفال المدينة يبحثون عن مدرسة!',
      body: `${ar(s.kids - s.seats)} أطفال بلا مقعد في المدرسة. يقول راسم: «أتمنى مدرسة بجانب بيتنا».`,
    });
  if (s.residents > s.care)
    n.push({
      b: 'P', c: 'pink', ask: 'شادن تطلب مساعدتك', initial: 'ش', say: 'أنا مريضة، والمستشفى مزدحم.', kicker: 'صحة',
      headline: 'المستشفى مزدحم جداً!',
      body: 'شادن تنتظر دورها منذ الصباح. مستشفى جديد سيساعد الجميع.',
    });
  if (s.happiness < 80)
    n.push({
      b: 'T', c: 'purple', ask: 'جدو عبدالعزيز يطلب مساعدتك', initial: 'ع', say: 'أريد مكاناً أخضر أجلس فيه مع أحفادي.', kicker: 'حدائق',
      headline: 'الأطفال يلعبون الكرة في الشارع',
      body: 'لا يوجد مكان كافٍ للعب. حديقة جديدة ستجعل الجيران أسعد.',
    });
  return n;
}

export type Person = { name: string; initial: string; ok: boolean; line: string; c: PaletteKey };

export function people(s: Stats, waiting: number): Person[] {
  const P: [string, string, boolean, string, string, PaletteKey][] = [
    ['أم رازن', 'ر', waiting === 0, 'نريد بيتاً قريباً من المدرسة', 'سكنت في بيتها الجديد!', 'orange'],
    ['راسم', 'ر', s.seats >= s.kids, 'أتمنى مدرسة بجانب بيتنا', 'يذهب إلى المدرسة مشياً كل صباح', 'cyan'],
    ['شادن', 'ش', s.care >= s.residents, 'أنا مريضة والمستشفى مزدحم', 'شُفيت وتلعب مع صديقاتها', 'pink'],
    ['جدو عبدالعزيز', 'ع', s.parks >= 6, 'أحب الجلوس تحت الأشجار', 'يطعم العصافير في الحديقة كل يوم', 'purple'],
    ['رفاه', 'ر', s.libs >= 1, 'أريد مكاناً مليئاً بالقصص', 'قرأت خمس قصص هذا الأسبوع!', 'green'],
    ['عم خالد', 'خ', s.markets >= 1, 'أريد دكاناً أبيع فيه الخبز', 'خبزه الطازج يعجب الجميع', 'red'],
  ];
  return P.map(([name, initial, ok, wish, done, c]) => ({ name, initial, ok, line: ok ? done : wish, c }));
}

export type Trophy = { name: string; desc: string; ok: boolean; icon: IconName; c: PaletteKey };

export function trophies(s: Stats, built: number, day: number): Trophy[] {
  return [
    { name: 'أول مبنى', desc: 'ابنِ أي شيء', ok: built >= 1, icon: 'hammer', c: 'orange' },
    { name: '٥٠ ساكناً', desc: 'مدينة صغيرة جميلة', ok: s.residents >= 50, icon: 'usersThree', c: 'cyan' },
    { name: 'مدرستان', desc: 'كل الأطفال يتعلمون', ok: s.schools >= 2, icon: 'graduationCap', c: 'yellow' },
    { name: 'مدينة سعيدة', desc: 'سعادة ٩٠٪', ok: s.happiness >= 90, icon: 'smiley', c: 'pink' },
    { name: 'أسبوع كامل', desc: 'وصلت لليوم ٧', ok: day >= 7, icon: 'calendarCheck', c: 'purple' },
    { name: 'مدينة كبيرة', desc: '١٠٠ ساكن', ok: s.residents >= 100, icon: 'buildings', c: 'green' },
  ];
}

export const moodIcon = (h: number): IconName => (h >= 70 ? 'smiley' : h >= 45 ? 'smileyMeh' : 'smileySad');

export const goodNews = (lastBuilt: BuildingCode | null) => {
  const lb = lastBuilt && B[lastBuilt];
  return lb ? `${lb.name} ${lb.fem ? 'جديدة تفتح أبوابها' : 'جديد يفتح أبوابه'} للسكان` : 'الحديقة الكبيرة أسعدت ١٢ ساكناً';
};
