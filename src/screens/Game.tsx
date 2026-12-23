import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { AdjustModal } from '../components/AdjustModal';
import { AnnalsModal } from '../components/AnnalsModal';
import { Compass } from '../components/Compass';
import { EditMembersModal } from '../components/EditMembersModal';
import { LoadEventModal } from '../components/LoadEventModal';
import { MemberBar } from '../components/MemberBar';
import { NewEventModal } from '../components/NewEventModal';
import { colors } from '../components/ui';
import { watchEvent } from '../data';
import { EventMember, GameEvent } from '../types';

type ModalName = 'new' | 'load' | 'members' | 'annals' | null;

export function Game({ eventId, onOpenEvent, onLeave }: {
  eventId: string; onOpenEvent: (id: string) => void; onLeave: () => void;
}) {
  const [event, setEvent] = useState<GameEvent | null | undefined>(undefined);
  const [modal, setModal] = useState<ModalName>(null);
  const [adjusting, setAdjusting] = useState<EventMember | null>(null);

  useEffect(() => watchEvent(eventId, setEvent), [eventId]);
  useEffect(() => { if (event === null) onLeave(); }, [event]);

  const open = (id: string) => { setModal(null); onOpenEvent(id); };
  const members = event?.members ?? [];
  // Keep the adjust window showing fresh numbers after a move.
  const adjustingLive = adjusting ? members.find((m) => m.id === adjusting.id) ?? adjusting : null;

  return (
    <View style={st.wrap}>
      <View style={st.menu}>
        <MenuItem label="New Event" onPress={() => setModal('new')} />
        <MenuItem label="Load Event" onPress={() => setModal('load')} />
        <MenuItem label="Members" onPress={() => setModal('members')} />
        <MenuItem label="Annals" onPress={() => setModal('annals')} />
      </View>
      <Text style={st.eventName} numberOfLines={1}>{event?.name ?? ''}</Text>
      {event === undefined ? <ActivityIndicator style={{ flex: 1 }} color={colors.accent} /> : <Compass members={members} />}
      <MemberBar members={members} onPick={setAdjusting} />

      <NewEventModal visible={modal === 'new'} onClose={() => setModal(null)} onCreated={open} />
      <LoadEventModal visible={modal === 'load'} onClose={() => setModal(null)} onLoad={open} currentEventId={eventId} onDeletedCurrent={() => setModal(null)} />
      <EditMembersModal visible={modal === 'members'} eventId={eventId} eventName={event?.name ?? ''} members={members} onClose={() => setModal(null)} />
      <AnnalsModal visible={modal === 'annals'} eventId={eventId} eventName={event?.name ?? ''} members={members} onClose={() => setModal(null)} />
      <AdjustModal eventId={eventId} member={adjustingLive} onClose={() => setAdjusting(null)} />
    </View>
  );
}

function MenuItem({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [st.menuItem, pressed && { backgroundColor: colors.line }]}>
      <Text style={st.menuText} numberOfLines={2}>{label}</Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  menu: { flexDirection: 'row', backgroundColor: colors.panel, borderBottomWidth: 1, borderBottomColor: colors.line },
  menuItem: { flex: 1, paddingVertical: 12, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center' },
  menuText: { color: colors.text, fontWeight: '700', fontSize: 13, textAlign: 'center' },
  eventName: { color: colors.accent, fontSize: 18, fontWeight: '800', textAlign: 'center', marginTop: 10 },
});
