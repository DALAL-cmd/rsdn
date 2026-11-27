// Isometric city map. The prototype used CSS 3D (rotateX(50deg) rotateZ(45deg), orthographic);
// here the same projection is computed by hand and drawn with react-native-svg.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, Easing, GestureResponderEvent, View } from 'react-native';
import Svg, { Circle, Defs, G, Pattern, Polygon, Rect } from 'react-native-svg';
import { B, BuildingCode, COLS, PIN_TILE, ROWS, TileCode, buildable, isBuilding } from '../game';
import { color, hard, palette, roofs } from '../theme';
import { Icon } from './Icon';
import { Txt } from './ui';

const CELL = 40;
const GW = COLS * CELL; // 240
const GH = ROWS * CELL; // 280
const VIEW_W = 390;
const VIEW_H = 310;
const OX = VIEW_W / 2;
const OY = VIEW_H / 2 + 18;
const C45 = Math.SQRT1_2;
const COSX = Math.cos((50 * Math.PI) / 180);
const SINX = Math.sin((50 * Math.PI) / 180);
const DEPTH = 22; // island thickness

type Pt = [number, number];

/** grid-plane point (x right, y down, z up) → view coordinates */
const P = (x: number, y: number, z = 0): Pt => {
  const dx = x - GW / 2, dy = y - GH / 2;
  return [OX + (dx - dy) * C45, OY + (dx + dy) * C45 * COSX - z * SINX];
};
const pts = (...p: Pt[]) => p.map((q) => q[0].toFixed(2) + ',' + q[1].toFixed(2)).join(' ');

// Affine matrix for flat ground-plane drawing.
const GROUND = (() => {
  const [e, f] = P(0, 0);
  return `matrix(${C45} ${C45 * COSX} ${-C45} ${C45 * COSX} ${e} ${f})`;
})();

const inPoly = (x: number, y: number, poly: Pt[]) => {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

/** Silhouette of an extruded box on tile i (inset 2, height h). */
const boxHull = (i: number, h: number): Pt[] => {
  const x0 = (i % COLS) * CELL + 2, y0 = Math.floor(i / COLS) * CELL + 2, x1 = x0 + 36, y1 = y0 + 36;
  return [P(x0, y0, h), P(x1, y0, h), P(x1, y0, 0), P(x1, y1, 0), P(x0, y1, 0), P(x0, y1, h)];
};

type Props = {
  width: number;
  grid: TileCode[];
  /** building selected in build mode (placeable tiles get highlighted) */
  placing: BuildingCode | null;
  building: boolean;
  showPin: boolean;
  /** tile index + counter of the most recent placement, for the grow animation */
  pop: { idx: number; n: number } | null;
  onTile: (i: number) => void;
};

export function CityMap({ width, grid, placing, building, showPin, pop, onTile }: Props) {
  const k = Math.min(1.2, width / VIEW_W);
  const [grow, setGrow] = useState(1);
  const anim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!pop) return;
    anim.setValue(0.02);
    setGrow(0.02);
    const id = anim.addListener(({ value }) => setGrow(value));
    Animated.timing(anim, { toValue: 1, duration: 600, easing: Easing.bezier(0.3, 1.6, 0.5, 1), useNativeDriver: false }).start();
    return () => anim.removeListener(id);
  }, [pop?.n]);

  const canPlace = (c: TileCode) => building && !!placing && buildable(c);

  // Responder events (not Pressable) so tap coordinates are available on every platform.
  const down = useRef<{ px: number; py: number; lx: number; ly: number } | null>(null);
  const onDown = (e: GestureResponderEvent) => {
    const n = e.nativeEvent;
    down.current = { px: n.pageX, py: n.pageY, lx: n.locationX, ly: n.locationY };
  };
  const onUp = (e: GestureResponderEvent) => {
    const d = down.current;
    down.current = null;
    if (!d || Math.hypot(e.nativeEvent.pageX - d.px, e.nativeEvent.pageY - d.py) > 10) return;
    hit(d.lx, d.ly);
  };
  const hit = (lx: number, ly: number) => {
    const x = lx / k, y = ly / k;
    // buildings first, front-most first
    for (let i = grid.length - 1; i >= 0; i--) {
      const c = grid[i];
      if (isBuilding(c) && B[c].h && inPoly(x, y, boxHull(i, B[c].h!))) return onTile(i);
    }
    const u = (x - OX) / C45, v = (y - OY) / (C45 * COSX);
    const gx = (u + v) / 2 + GW / 2, gy = (v - u) / 2 + GH / 2;
    if (gx < 0 || gy < 0 || gx >= GW || gy >= GH) return;
    onTile(Math.floor(gy / CELL) * COLS + Math.floor(gx / CELL));
  };

  const ground = useMemo(
    () =>
      grid.map((c, i) => {
        const x = (i % COLS) * CELL, y = Math.floor(i / COLS) * CELL;
        if (canPlace(c))
          return <Rect key={i} x={x + 4} y={y + 4} width={32} height={32} rx={5} fill="rgba(255,255,255,0.55)" stroke="#fff" strokeWidth={2.5} strokeDasharray="6 4" />;
        if (c === 'R')
          return (
            <G key={i}>
              <Rect x={x} y={y} width={CELL} height={CELL} fill={color.n500} />
              <Circle cx={x + 20} cy={y + 20} r={2} fill="#fff" />
            </G>
          );
        if (c === 'W')
          return (
            <G key={i}>
              <Rect x={x} y={y} width={CELL} height={CELL} fill={color.accent400} />
              <Rect x={x} y={y} width={CELL} height={CELL} fill="url(#water)" />
            </G>
          );
        if (c === 'E')
          return <Rect key={i} x={x + 7} y={y + 7} width={26} height={26} rx={5} fill={color.lot} stroke={color.lotDash} strokeWidth={2} strokeDasharray="5 4" />;
        return null;
      }),
    [grid, building, placing]
  );

  const boxes = grid.map((c, i) => {
    if (!isBuilding(c) || !B[c].h || canPlace(c)) return null;
    const b = B[c];
    const h = b.h! * (pop?.idx === i ? grow : 1);
    const cx = (i % COLS) * CELL, cy = Math.floor(i / COLS) * CELL;
    const x0 = cx + 4, y0 = cy + 4, x1 = cx + 36, y1 = cy + 36;
    const roof = c === 'H' ? roofs[i % 4] : palette[b.c].solid;
    // window bands (56% × 34%, positioned 50% / 40% as in the prototype)
    const sx0 = x0 + 32 * 0.22, sx1 = x0 + 32 * 0.78, sz1 = h * 0.736, sz0 = h * 0.396;
    const ey0 = y0 + (32 - 32 * 0.34) * 0.4, ey1 = ey0 + 32 * 0.34, ez0 = h * 0.22, ez1 = h * 0.78;
    return (
      <G key={i}>
        <Polygon points={pts(P(x0, y1, 0), P(x1, y1, 0), P(x1, y1, h), P(x0, y1, h))} fill={color.wall} />
        <Polygon points={pts(P(sx0, y1, sz0), P(sx1, y1, sz0), P(sx1, y1, sz1), P(sx0, y1, sz1))} fill={color.accent300} />
        <Polygon points={pts(P(x1, y0, 0), P(x1, y1, 0), P(x1, y1, h), P(x1, y0, h))} fill={color.wallShade} />
        <Polygon points={pts(P(x1, ey0, ez0), P(x1, ey1, ez0), P(x1, ey1, ez1), P(x1, ey0, ez1))} fill={color.accent400} />
        <Polygon points={pts(P(x0 - 2, y0 - 2, h), P(x1 + 2, y0 - 2, h), P(x1 + 2, y1 + 2, h), P(x0 - 2, y1 + 2, h))} fill={roof} strokeLinejoin="round" />
        <Polygon points={pts(P(x0 - 1, y0 - 1, h), P(x1 + 1, y0 - 1, h), P(x1 + 1, y1 + 1, h), P(x0 - 1, y1 + 1, h))} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={2} />
      </G>
    );
  });

  // Billboarded sprites: bottom-centre anchored at the projected point.
  const sprite = (key: string, i: number, z: number, size: number, node: React.ReactNode, opacity = 1) => {
    const [x, y] = P((i % COLS) * CELL + 20, Math.floor(i / COLS) * CELL + 20, z);
    return (
      <View key={key} style={{ position: 'absolute', left: x * k - size / 2, top: y * k - size, width: size, height: size, opacity }}>
        {node}
      </View>
    );
  };
  const badge = (code: BuildingCode, withShadow: boolean) => {
    const sw = palette[B[code].c];
    return (
      <View
        style={{
          width: 28, height: 28, borderRadius: 14, backgroundColor: sw.solid, borderWidth: 2, borderColor: '#fff',
          alignItems: 'center', justifyContent: 'center', boxShadow: withShadow ? hard(2, sw.shade) : undefined,
        }}
      >
        <Icon name={B[code].icon} size={16} color={sw.on} />
      </View>
    );
  };

  const sprites = grid.map((c, i) => {
    if (canPlace(c)) return sprite('g' + i, i, 6, 28, badge(placing!, false), 0.85);
    if (c === 'T') return sprite('t' + i, i, 0, 36, <Icon name="tree" weight="fill" size={36} color={color.tree} />);
    if (isBuilding(c)) return sprite('b' + i, i, B[c].h! + 4, 28, badge(c, true));
    return null;
  });


  return (
    <View style={{ height: VIEW_H * k, width, alignItems: 'center' }}>
      {/* clouds */}
      <View style={{ position: 'absolute', top: 24, right: 30, width: 70, height: 22, borderRadius: 11, backgroundColor: '#fff', opacity: 0.85 }} />
      <View style={{ position: 'absolute', top: 14, right: 14, width: 66, height: 18, borderRadius: 9, backgroundColor: '#fff', opacity: 0.85 }} />
      <View style={{ position: 'absolute', top: 70, left: 24, width: 56, height: 18, borderRadius: 9, backgroundColor: '#fff', opacity: 0.7 }} />
      <View style={{ position: 'absolute', top: 62, left: 36, width: 52, height: 14, borderRadius: 7, backgroundColor: '#fff', opacity: 0.7 }} />

      <View style={{ width: VIEW_W * k, height: VIEW_H * k }}>
        <Svg width={VIEW_W * k} height={VIEW_H * k} viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} pointerEvents="none">
          <Defs>
            <Pattern id="grass" width={6} height={6} patternUnits="userSpaceOnUse">
              <Circle cx={3} cy={3} r={1.1} fill={color.grassDot} />
            </Pattern>
            <Pattern id="water" width={6} height={6} patternUnits="userSpaceOnUse">
              <Circle cx={3} cy={3} r={1.25} fill={color.accent300} />
            </Pattern>
          </Defs>
          {/* island sides with a grass lip */}
          <Polygon points={pts(P(0, GH, 0), P(GW, GH, 0), P(GW, GH, -DEPTH), P(0, GH, -DEPTH))} fill={color.earthSouth} />
          <Polygon points={pts(P(0, GH, 0), P(GW, GH, 0), P(GW, GH, -5), P(0, GH, -5))} fill={color.lipSouth} />
          <Polygon points={pts(P(GW, 0, 0), P(GW, GH, 0), P(GW, GH, -DEPTH), P(GW, 0, -DEPTH))} fill={color.earthEast} />
          <Polygon points={pts(P(GW, 0, 0), P(GW, GH, 0), P(GW, GH, -5), P(GW, 0, -5))} fill={color.lipEast} />
          <G transform={GROUND}>
            <Rect x={0} y={0} width={GW} height={GH} fill={color.grass} />
            <Rect x={0} y={0} width={GW} height={GH} fill="url(#grass)" />
            {ground}
          </G>
          {boxes}
        </Svg>

        <View style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} pointerEvents="none">
          {sprites}
          {showPin && grid[PIN_TILE] === 'H' &&
            sprite('pin', PIN_TILE, 60, 28,
              <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: color.accent2, borderWidth: 3, borderColor: '#fff', alignItems: 'center', justifyContent: 'center', boxShadow: hard(3, color.accent2_700) }}>
                <Txt size={14} weight={700} color="#fff" lh={1.3} center>!</Txt>
              </View>
            )}
        </View>

        <View
          onStartShouldSetResponder={() => true}
          onResponderGrant={onDown}
          onResponderRelease={onUp}
          accessibilityLabel="خريطة المدينة"
          style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }}
        />
      </View>
    </View>
  );
}
