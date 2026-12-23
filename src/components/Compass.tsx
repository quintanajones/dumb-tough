import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, Pressable, StyleSheet, Text, View } from 'react-native';
import { byName } from '../format';
import { EventMember } from '../types';
import { Avatar } from './Avatar';

const TOKEN = 40;
const QUAD = { tl: '#ff7676', tr: '#41a8ff', bl: '#9aed97', br: '#ffe45c' };
/** Smallest view: a 4x4 grid (2 cells per side of each axis). */
const MIN_EXTENT = 2;

const keyOf = (m: { x: number; y: number }) => `${m.x},${m.y}`;

/**
 * How many grid units to show on each side of the centre: zoomed in as far as possible,
 * never below a 4x4 grid, and always one empty grid cell beyond the farthest member.
 */
export function extentFor(points: { x: number; y: number }[]) {
  const far = points.reduce((mx, m) => Math.max(mx, Math.abs(m.x), Math.abs(m.y)), 0);
  return Math.max(MIN_EXTENT, far + 1);
}

/** Political-compass style chart: x = Weak → Tough, y = Dumb → Smrt. */
/** `extent` fixes the zoom (used by replays); otherwise it fits the members. */
export function Compass({ members: unsorted, extent: fixedExtent }: { members: EventMember[]; extent?: number }) {
  // Alphabetical, so opened stacks go round clockwise from 12 o'clock in name order.
  const members = byName(unsorted);
  const [size, setSize] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize(Math.floor(Math.min(width, height)));
  };

  const extent = fixedExtent ?? extentFor(members);
  const cell = size / (extent * 2);
  const toPx = (x: number, y: number) => ({ x: (x + extent) * cell, y: (extent - y) * cell });

  // Members sharing a spot form a stack, shown as a number until it is tapped open.
  const groups = new Map<string, EventMember[]>();
  members.forEach((m) => groups.set(keyOf(m), [...(groups.get(keyOf(m)) ?? []), m]));
  const openKey = open && (groups.get(open)?.length ?? 0) > 1 ? open : null;

  return (
    <View style={st.wrap} onLayout={onLayout}>
      {size > 0 && (
        <View style={{ width: size, height: size }}>
          <View style={st.quads}>
            <View style={st.qrow}><View style={[st.q, { backgroundColor: QUAD.tl }]} /><View style={[st.q, { backgroundColor: QUAD.tr }]} /></View>
            <View style={st.qrow}><View style={[st.q, { backgroundColor: QUAD.bl }]} /><View style={[st.q, { backgroundColor: QUAD.br }]} /></View>
          </View>
          {Array.from({ length: extent * 2 - 1 }, (_, i) => (
            <React.Fragment key={i}>
              <View style={[st.gridV, { left: (i + 1) * cell }]} />
              <View style={[st.gridH, { top: (i + 1) * cell }]} />
            </React.Fragment>
          ))}
          <View style={[st.axisV, { left: size / 2 - 1.5 }]} />
          <View style={[st.axisH, { top: size / 2 - 1.5 }]} />
          <Text style={[st.axisLabel, st.top]}>SMRT</Text>
          <Text style={[st.axisLabel, st.bottom]}>DUMB</Text>
          <Text style={[st.axisLabel, st.left]}>WEAK</Text>
          <Text style={[st.axisLabel, st.right]}>TOUGH</Text>

          {members.map((m) => {
            const group = groups.get(keyOf(m))!;
            const centre = toPx(m.x, m.y);
            const stacked = group.length > 1;
            const expanded = keyOf(m) === openKey;
            let dx = 0;
            let dy = 0;
            if (expanded) {
              // Polar array: evenly spaced round the point, starting at 12 o'clock.
              const n = group.length;
              const r = Math.max(TOKEN * 1.15, (n * TOKEN * 1.15) / (2 * Math.PI));
              const a = -Math.PI / 2 + (2 * Math.PI * group.indexOf(m)) / n;
              dx = r * Math.cos(a);
              dy = r * Math.sin(a);
            }
            return (
              <Token
                key={m.id}
                member={m}
                x={centre.x + dx}
                y={centre.y + dy}
                visible={!stacked || expanded}
                front={expanded}
              />
            );
          })}

          {[...groups.entries()].filter(([, g]) => g.length > 1).map(([k, g]) => (
            <StackBadge
              key={k}
              count={g.length}
              at={toPx(g[0].x, g[0].y)}
              expanded={k === openKey}
              onPress={() => setOpen(k === openKey ? null : k)}
            />
          ))}
        </View>
      )}
    </View>
  );
}

/** Springs a token or badge to a new spot (used when members move or the chart rescales). */
function useSpring(x: number, y: number) {
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  useEffect(() => {
    Animated.spring(pos, { toValue: { x, y }, useNativeDriver: true, friction: 7 }).start();
  }, [x, y]);
  return pos;
}

function Token({ member, x, y, visible, front }: {
  member: EventMember; x: number; y: number; visible: boolean; front: boolean;
}) {
  const pos = useSpring(x - TOKEN / 2, y - TOKEN / 2);
  const fade = useRef(new Animated.Value(visible ? 1 : 0)).current;
  useEffect(() => {
    Animated.timing(fade, { toValue: visible ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [visible]);
  return (
    <Animated.View
      pointerEvents="none"
      style={[st.token, { zIndex: front ? 20 : 1, opacity: fade, transform: [...pos.getTranslateTransform(), { scale: fade }] }]}
    >
      <Avatar photo={member.photo} size={TOKEN} border="#fff" />
    </Animated.View>
  );
}

function StackBadge({ count, at, expanded, onPress }: {
  count: number; at: { x: number; y: number }; expanded: boolean; onPress: () => void;
}) {
  const pos = useSpring(at.x - TOKEN / 2, at.y - TOKEN / 2);
  return (
    <Animated.View style={[st.token, { zIndex: expanded ? 21 : 10, transform: pos.getTranslateTransform() }]}>
      <Pressable
        onPress={onPress}
        hitSlop={8}
        accessibilityRole="button"
        accessibilityLabel={`${count} members here. ${expanded ? 'Collapse' : 'Show them'}`}
        style={[st.badge, expanded && st.badgeOpen]}
      >
        <Text style={[st.badgeText, expanded && { color: '#111' }]}>{count}</Text>
      </Pressable>
    </Animated.View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8 },
  quads: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  qrow: { flex: 1, flexDirection: 'row' },
  q: { flex: 1 },
  gridV: { position: 'absolute', top: 0, bottom: 0, width: StyleSheet.hairlineWidth, backgroundColor: 'rgba(0,0,0,0.25)' },
  gridH: { position: 'absolute', left: 0, right: 0, height: StyleSheet.hairlineWidth, backgroundColor: 'rgba(0,0,0,0.25)' },
  axisV: { position: 'absolute', top: 0, bottom: 0, width: 3, backgroundColor: '#111' },
  axisH: { position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: '#111' },
  axisLabel: { position: 'absolute', fontWeight: '900', fontSize: 12, color: '#111', backgroundColor: 'rgba(255,255,255,0.75)', paddingHorizontal: 5, borderRadius: 4, overflow: 'hidden' },
  top: { top: 4, alignSelf: 'center', left: 0, right: 0, textAlign: 'center', marginHorizontal: '40%' },
  bottom: { bottom: 4, left: 0, right: 0, textAlign: 'center', marginHorizontal: '40%' },
  left: { left: 4, top: '50%', marginTop: 6 },
  right: { right: 4, top: '50%', marginTop: 6 },
  token: { position: 'absolute', left: 0, top: 0, width: TOKEN, height: TOKEN, borderRadius: TOKEN / 2, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 4 },
  badge: { width: TOKEN, height: TOKEN, borderRadius: TOKEN / 2, backgroundColor: '#111', borderWidth: 2, borderColor: '#fff', alignItems: 'center', justifyContent: 'center' },
  badgeOpen: { backgroundColor: '#fff', borderColor: '#111' },
  badgeText: { color: '#fff', fontSize: 18, fontWeight: '900' },
});
