import React from 'react';
import {
  ArrowCounterClockwise, Books, Buildings, CalendarCheck, CaretLeft, Coins, Confetti, CrownSimple,
  FireTruck, FirstAid, GraduationCap, Hammer, House, LockSimple, MapTrifold, MoonStars, Newspaper,
  Shovel, Smiley, SmileyMeh, SmileySad, Sparkle, SquaresFour, Storefront, Student, Sun, Train, Tree,
  Trophy, UsersThree, X,
} from 'phosphor-react-native';

const ICONS = {
  arrowCounterClockwise: ArrowCounterClockwise, books: Books, buildings: Buildings, calendarCheck: CalendarCheck,
  caretLeft: CaretLeft, coins: Coins, confetti: Confetti, crownSimple: CrownSimple, fireTruck: FireTruck,
  firstAid: FirstAid, graduationCap: GraduationCap, hammer: Hammer, house: House, lockSimple: LockSimple,
  mapTrifold: MapTrifold, moonStars: MoonStars, newspaper: Newspaper, shovel: Shovel, smiley: Smiley,
  smileyMeh: SmileyMeh, smileySad: SmileySad, sparkle: Sparkle, squaresFour: SquaresFour, storefront: Storefront,
  student: Student, sun: Sun, train: Train, tree: Tree, trophy: Trophy, usersThree: UsersThree, x: X,
} as const;

export type IconName = keyof typeof ICONS;

type Props = { name: IconName; size: number; color?: string; weight?: 'duotone' | 'fill' };

/** Phosphor icon — duotone by default, as in the design. */
export function Icon({ name, size, color = '#201e1d', weight = 'duotone' }: Props) {
  const C = ICONS[name];
  return <C size={size} color={color} weight={weight} />;
}
