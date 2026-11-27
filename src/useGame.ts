import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  B, BuildingCode, Category, DEFAULT_NAME, Save, Tab, ar, buildable, fresh, isBuilding, needs as calcNeeds, stats as calcStats,
} from './game';
import type { IconName } from './components/Icon';

const KEY = 'gaims-vivid-v1';

/** Transient UI state (not persisted). */
type Ui = {
  building: boolean;
  sel: BuildingCode | null;
  cat: 'all' | Category;
  info: BuildingCode | null;
  toast: { text: string; icon: IconName } | null;
  night: { income: number; arrivals: number } | null;
  pop: { idx: number; n: number } | null;
};
const UI0: Ui = { building: false, sel: null, cat: 'all', info: null, toast: null, night: null, pop: null };

export function useGame() {
  const [ready, setReady] = useState(false);
  const [save, setSave] = useState<Save>(fresh);
  const [ui, setUi] = useState<Ui>(UI0);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const d = raw ? JSON.parse(raw) : null;
        if (d && Array.isArray(d.grid) && d.grid.length === 42) setSave((s) => ({ ...s, ...d }));
      })
      .catch(() => {})
      .finally(() => setReady(true));
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  useEffect(() => {
    if (ready) AsyncStorage.setItem(KEY, JSON.stringify(save)).catch(() => {});
  }, [ready, save]);

  const patch = useCallback((p: Partial<Save>) => setSave((s) => ({ ...s, ...p })), []);
  const patchUi = useCallback((p: Partial<Ui>) => setUi((u) => ({ ...u, ...p })), []);

  const stats = useMemo(() => calcStats(save.grid, save.waiting), [save.grid, save.waiting]);
  const needs = useMemo(() => calcNeeds(stats, save.waiting), [stats, save.waiting]);

  const toast = (text: string, icon: IconName) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    patchUi({ toast: { text, icon } });
    toastTimer.current = setTimeout(() => patchUi({ toast: null }), 2600);
  };

  const startBuild = (code?: BuildingCode) => {
    patch({ tab: 'city' });
    patchUi({ building: true, sel: code ?? null, cat: code ? B[code].cat : 'all', info: null });
  };

  const place = (i: number) => {
    const sel = ui.sel;
    if (!sel) return;
    const b = B[sel];
    if (save.coins < b.cost) return toast('العملات لا تكفي! نَم للصباح لتجمع المزيد.', 'coins');
    const grid = save.grid.slice();
    grid[i] = sel;
    patch({
      grid,
      coins: save.coins - b.cost,
      built: save.built + 1,
      lastBuilt: sel,
      waiting: sel === 'H' ? Math.max(0, save.waiting - 1) : save.waiting,
    });
    patchUi({ building: false, sel: null, pop: { idx: i, n: (ui.pop?.n ?? 0) + 1 } });
    toast(`${b.fem ? 'بُنيت' : 'بُني'} ${b.name}! ${b.desc}`, 'confetti');
  };

  const tapTile = (i: number) => {
    const c = save.grid[i];
    if (ui.building) {
      if (ui.sel && buildable(c)) place(i);
    } else if (isBuilding(c)) patchUi({ info: c });
    else if (buildable(c)) startBuild();
  };

  const sleep = () => {
    const arrivals = save.day % 2 ? 2 : 1;
    patch({ day: save.day + 1, coins: save.coins + stats.income, waiting: Math.min(5, save.waiting + arrivals), paperRead: false });
    patchUi({ night: { income: stats.income, arrivals }, info: null, building: false, sel: null });
  };

  const go = (tab: Tab) => {
    patch(tab === 'paper' ? { tab, paperRead: true } : { tab });
    patchUi({ info: null });
  };

  return {
    ready, save, ui, stats, needs,
    setName: (name: string) => patch({ name }),
    start: () => patch({ started: true, name: save.name.trim() || DEFAULT_NAME, tab: 'city' }),
    go,
    startBuild,
    cancelBuild: () => patchUi({ building: false, sel: null }),
    select: (sel: BuildingCode) => patchUi({ sel }),
    setCat: (cat: Ui['cat']) => patchUi({ cat }),
    tapTile,
    closeInfo: () => patchUi({ info: null }),
    sleep,
    readPaper: () => {
      patchUi({ night: null });
      patch({ tab: 'paper', paperRead: true });
    },
    reset: () => {
      setSave(fresh());
      setUi(UI0);
    },
    fmt: ar,
  };
}

export type Game = ReturnType<typeof useGame>;
