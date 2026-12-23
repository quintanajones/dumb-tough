import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { watchAnnals } from '../data';
import { AnnalEntry } from '../types';
import { Sheet, colors, s } from './ui';

const signed = (n = 0) => (n > 0 ? `+${n}` : `${n}`);

export function AnnalsModal({ visible, eventId, onClose }: { visible: boolean; eventId: string; onClose: () => void }) {
  const [entries, setEntries] = useState<AnnalEntry[]>([]);
  useEffect(() => (visible ? watchAnnals(eventId, setEntries) : undefined), [visible, eventId]);

  return (
    <Sheet visible={visible} title="Event Annals" onClose={onClose}>
      <FlatList
        style={{ flexGrow: 0 }}
        data={entries}
        keyExtractor={(e) => e.id}
        ListEmptyComponent={<Text style={s.empty}>Nothing has happened yet.</Text>}
        renderItem={({ item: e }) => (
          <View style={st.row}>
            <Text style={st.when}>{new Date(e.createdAt).toLocaleString()}</Text>
            <Text style={st.what}>
              <Text style={{ fontWeight: '800' }}>{e.memberName}</Text>
              {e.kind === 'move'
                ? `   Strong ${signed(e.dx)} · Smrt ${signed(e.dy)}  →  (${e.x}, ${e.y})`
                : ''}
            </Text>
            {!!e.description && <Text style={st.desc}>{e.description}</Text>}
          </View>
        )}
      />
    </Sheet>
  );
}

const st = StyleSheet.create({
  row: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  when: { color: colors.dim, fontSize: 12 },
  what: { color: colors.text, fontSize: 15, marginTop: 2 },
  desc: { color: colors.text, fontSize: 14, fontStyle: 'italic', marginTop: 4, opacity: 0.85 },
});
