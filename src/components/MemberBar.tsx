import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { EventMember } from '../types';
import { Avatar } from './Avatar';
import { colors } from './ui';

/** Row of member pictures + names under the chart. Tap one to move them. */
export function MemberBar({ members, onPick }: { members: EventMember[]; onPick: (m: EventMember) => void }) {
  return (
    <ScrollView horizontal style={st.bar} contentContainerStyle={st.content} showsHorizontalScrollIndicator={false}>
      {members.map((m) => (
        <Pressable key={m.id} onPress={() => onPick(m)} style={({ pressed }) => [st.item, pressed && { opacity: 0.6 }]}>
          <Avatar photo={m.photo} size={56} border={colors.accent} />
          <Text style={st.name} numberOfLines={2}>{m.name}</Text>
          <Text style={st.score}>{m.x}, {m.y}</Text>
        </Pressable>
      ))}
      {members.length === 0 && <Text style={st.name}>No members — use Edit Members.</Text>}
    </ScrollView>
  );
}

const st = StyleSheet.create({
  bar: { flexGrow: 0, borderTopWidth: 1, borderTopColor: colors.line, backgroundColor: colors.panel },
  content: { paddingHorizontal: 10, paddingVertical: 10, gap: 12, alignItems: 'center' },
  item: { alignItems: 'center', width: 72 },
  name: { color: colors.text, fontSize: 12, fontWeight: '700', marginTop: 4, maxWidth: 72, textAlign: 'center' },
  score: { color: colors.dim, fontSize: 11 },
});
