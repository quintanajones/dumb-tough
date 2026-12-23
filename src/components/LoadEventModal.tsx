import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { deleteEvent, listEvents } from '../data';
import { formatDate } from '../format';
import { GameEvent } from '../types';
import { Btn, Confirm, Sheet, colors, s } from './ui';

export function LoadEventModal({ visible, onClose, onLoad, currentEventId, onDeletedCurrent }: {
  visible: boolean;
  onClose: () => void;
  onLoad: (eventId: string) => void;
  currentEventId?: string | null;
  onDeletedCurrent?: () => void;
}) {
  const [events, setEvents] = useState<GameEvent[] | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<GameEvent | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setEvents(null);
    setSelected(null);
    listEvents()
      .then(setEvents)
      .catch((e) => { Alert.alert('Could not load events', String(e?.message ?? e)); setEvents([]); });
  }, [visible]);

  const doDelete = async () => {
    if (!deleting) return;
    setBusy(true);
    try {
      await deleteEvent(deleting.id);
      setEvents((ev) => (ev ?? []).filter((e) => e.id !== deleting.id));
      if (selected === deleting.id) setSelected(null);
      if (deleting.id === currentEventId) onDeletedCurrent?.();
      setDeleting(null);
    } catch (e: any) {
      Alert.alert('Could not delete event', String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      title="Load Event"
      onClose={onClose}
      footer={<Btn title="Load Event" onPress={() => selected && onLoad(selected)} disabled={!selected} />}
    >
      {!events ? <ActivityIndicator color={colors.accent} style={{ margin: 20 }} /> : (
        <ScrollView style={{ flexGrow: 0 }}>
          {events.length === 0 && <Text style={s.empty}>No events yet. Make one with New Event.</Text>}
          {events.map((e) => (
            <View key={e.id} style={[st.row, selected === e.id && st.rowOn]}>
              <Pressable style={{ flex: 1 }} onPress={() => setSelected(e.id)}>
                <Text style={st.name}>{e.name}</Text>
                <Text style={st.meta}>{formatDate(e.createdAt)} · {e.members?.length ?? 0} members</Text>
              </Pressable>
              <Btn title="Delete" kind="danger" small onPress={() => setDeleting(e)} />
            </View>
          ))}
        </ScrollView>
      )}
      <Confirm
        visible={!!deleting}
        message={`Delete "${deleting?.name}" and all of its annals? This can't be undone.`}
        onYes={doDelete}
        onNo={() => setDeleting(null)}
        busy={busy}
      />
    </Sheet>
  );
}

const st = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, borderRadius: 10, borderWidth: 2, borderColor: 'transparent', marginBottom: 6, backgroundColor: colors.bg },
  rowOn: { borderColor: colors.accent },
  name: { color: colors.text, fontSize: 16, fontWeight: '700' },
  meta: { color: colors.dim, fontSize: 13, marginTop: 2 },
});
