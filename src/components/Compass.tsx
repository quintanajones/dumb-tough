import React, { useEffect, useRef, useState } from 'react';
import { Animated, LayoutChangeEvent, StyleSheet, Text, View } from 'react-native';
import { EventMember, LIMIT } from '../types';
import { Avatar } from './Avatar';

const TOKEN = 40;
const QUAD = { tl: '#ff7676', tr: '#41a8ff', bl: '#9aed97', br: '#ffe45c' };

/** Political-compass style chart: x = Weak → Strong, y = Dumb → Smrt. */
export function Compass({ members }: { members: EventMember[] }) {
  const [size, setSize] = useState(0);
  const onLayout = (e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    setSize(Math.floor(Math.min(width, height)));
  };

  // Members sharing a spot get fanned out a little so they all stay visible.
  const seen: Record<string, number> = {};
  const placed = members.map((m) => {
    const key = `${m.x},${m.y}`;
    const n = (seen[key] = (seen[key] ?? -1) + 1);
    return { m, n };
  });

  const cell = size / (LIMIT * 2);
  return (
    <View style={st.wrap} onLayout={onLayout}>
      {size > 0 && (
        <View style={{ width: size, height: size }}>
          <View style={st.quads}>
            <View style={st.qrow}><View style={[st.q, { backgroundColor: QUAD.tl }]} /><View style={[st.q, { backgroundColor: QUAD.tr }]} /></View>
            <View style={st.qrow}><View style={[st.q, { backgroundColor: QUAD.bl }]} /><View style={[st.q, { backgroundColor: QUAD.br }]} /></View>
          </View>
          {Array.from({ length: LIMIT * 2 - 1 }, (_, i) => (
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
          <Text style={[st.axisLabel, st.right]}>STRONG</Text>
          {placed.map(({ m, n }) => (
            <Token key={m.id} member={m} size={size} offset={n * 9} />
          ))}
        </View>
      )}
    </View>
  );
}

function Token({ member, size, offset }: { member: EventMember; size: number; offset: number }) {
  const toXY = () => ({
    x: ((member.x + LIMIT) / (LIMIT * 2)) * size - TOKEN / 2 + offset,
    y: ((LIMIT - member.y) / (LIMIT * 2)) * size - TOKEN / 2 + offset,
  });
  const pos = useRef(new Animated.ValueXY(toXY())).current;
  useEffect(() => {
    Animated.spring(pos, { toValue: toXY(), useNativeDriver: true, friction: 6 }).start();
  }, [member.x, member.y, size, offset]);
  return (
    <Animated.View style={[st.token, { transform: pos.getTranslateTransform() }]}>
      <Avatar photo={member.photo} size={TOKEN} border="#fff" />
    </Animated.View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 8 },
  quads: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 },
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
  token: { position: 'absolute', left: 0, top: 0, shadowColor: '#000', shadowOpacity: 0.5, shadowRadius: 3, shadowOffset: { width: 0, height: 1 }, elevation: 4 },
});
