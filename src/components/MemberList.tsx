import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { byName } from '../format';
import { Member } from '../types';
import { Avatar } from './Avatar';
import { PencilIcon } from './icons';
import { Btn, colors } from './ui';

/** Vertical member list shared by New Event and Event Members. */
export function MemberList({ members, checked, onToggle, onEdit, onRemove, onAdd }: {
  members: Member[];
  checked?: Set<string>;
  onToggle?: (id: string) => void;
  onEdit: (m: Member) => void;
  onRemove?: (m: Member) => void;
  onAdd: () => void;
}) {
  return (
    <View style={{ flexShrink: 1 }}>
      <ScrollView style={{ flexGrow: 0 }}>
        {byName(members).map((m) => {
          const on = checked?.has(m.id);
          return (
            <View key={m.id} style={st.row}>
              {checked && (
                <Pressable onPress={() => onToggle?.(m.id)} hitSlop={8} accessibilityRole="checkbox" accessibilityState={{ checked: on }}>
                  <View style={[st.box, on && st.boxOn]}>{on && <Text style={st.tick}>✓</Text>}</View>
                </Pressable>
              )}
              <Pressable style={st.who} onPress={() => (checked ? onToggle?.(m.id) : onEdit(m))}>
                <Avatar photo={m.photo} size={40} />
                <Text style={st.name} numberOfLines={2}>{m.name}</Text>
              </Pressable>
              <Btn title="Edit" icon={<PencilIcon />} label={`Edit ${m.name}`} kind="plain" small onPress={() => onEdit(m)} />
              {onRemove && <Btn title="✕" label={`Remove ${m.name}`} kind="danger" small onPress={() => onRemove(m)} />}
            </View>
          );
        })}
      </ScrollView>
      <Pressable onPress={onAdd} style={({ pressed }) => [st.add, pressed && { opacity: 0.6 }]} accessibilityLabel="Add member">
        <Text style={st.plus}>＋</Text>
        <Text style={st.addText}>Add member</Text>
      </Pressable>
    </View>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.line },
  box: { width: 26, height: 26, borderRadius: 6, borderWidth: 2, borderColor: colors.dim, alignItems: 'center', justifyContent: 'center' },
  boxOn: { backgroundColor: colors.accent, borderColor: colors.accent },
  tick: { color: '#111', fontWeight: '900' },
  who: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { color: colors.text, fontSize: 16, fontWeight: '600', flexShrink: 1 },
  add: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  plus: { color: colors.accent, fontSize: 24, fontWeight: '900' },
  addText: { color: colors.accent, fontSize: 16, fontWeight: '700' },
});
