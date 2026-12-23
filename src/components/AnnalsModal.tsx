import React, { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { watchAnnals } from '../data';
import { AnnalEntry, EventMember } from '../types';
import { ReplayModal } from './ReplayModal';
import { Btn, Sheet, colors, s } from './ui';

/** Date and time without seconds, in the phone's own format. */
const when = (ms: number) => {
  const d = new Date(ms);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
};

/** Points added, worded like the move window: e.g. "+2 Tough  +1 Dumb". */
const points = (dx = 0, dy = 0) => {
  const part = (v: number, low: string, high: string) => (v === 0 ? null : `+${Math.abs(v)} ${v < 0 ? low : high}`);
  return [part(dx, 'Weak', 'Tough'), part(dy, 'Dumb', 'Smrt')].filter(Boolean).join('  ');
};

export function AnnalsModal({ visible, eventId, members, onClose }: {
  visible: boolean; eventId: string; members: EventMember[]; onClose: () => void;
}) {
  const [entries, setEntries] = useState<AnnalEntry[]>([]);
  const [replaying, setReplaying] = useState(false);
  useEffect(() => (visible ? watchAnnals(eventId, setEntries) : undefined), [visible, eventId]);

  return (
    <Sheet
      visible={visible}
      title="Event Annals"
      onClose={onClose}
      footer={<Btn title="▶  Replay" onPress={() => setReplaying(true)} disabled={!entries.some((e) => e.kind === 'move')} />}
    >
      <FlatList
        style={{ flexGrow: 0 }}
        data={[...entries].sort((a, b) => a.createdAt - b.createdAt)}
        keyExtractor={(e) => e.id}
        ListEmptyComponent={<Text style={s.empty}>Nothing has happened yet.</Text>}
        renderItem={({ item: e }) => (
          <View style={st.row}>
            <Text style={st.when}>{when(e.createdAt)}</Text>
            <Text style={st.what}>
              <Text style={{ fontWeight: '800' }}>{e.memberName}</Text>
              {e.description ? `: ${e.description}` : ''}
            </Text>
            {e.kind === 'move' && !!points(e.dx, e.dy) && <Text style={st.points}>{points(e.dx, e.dy)}</Text>}
          </View>
        )}
      />
      <ReplayModal visible={replaying} entries={entries} members={members} onClose={() => setReplaying(false)} />
    </Sheet>
  );
}

const st = StyleSheet.create({
  row: { paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: colors.line },
  when: { color: colors.dim, fontSize: 12 },
  what: { color: colors.text, fontSize: 15, marginTop: 2 },
  points: { color: colors.accent, fontSize: 14, fontWeight: '700', marginTop: 4 },
});
