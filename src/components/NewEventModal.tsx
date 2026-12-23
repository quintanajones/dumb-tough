import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Text, TextInput } from 'react-native';
import { createEvent, loadRoster, saveRosterMember } from '../data';
import { Member } from '../types';
import { MemberEditModal } from './MemberEditModal';
import { MemberList } from './MemberList';
import { Btn, Sheet, colors, s } from './ui';

export function NewEventModal({ visible, onClose, onCreated }: {
  visible: boolean; onClose: () => void; onCreated: (eventId: string) => void;
}) {
  const [name, setName] = useState('');
  const [roster, setRoster] = useState<Member[] | null>(null);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<{ member: Member | null } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setName('');
    setRoster(null);
    loadRoster()
      .then((r) => { setRoster(r); setChecked(new Set(r.map((m) => m.id))); })
      .catch((e) => { Alert.alert('Could not load members', String(e?.message ?? e)); setRoster([]); });
  }, [visible]);

  const toggle = (id: string) => setChecked((prev) => {
    const next = new Set(prev);
    next.has(id) ? next.delete(id) : next.add(id);
    return next;
  });

  const saveMember = async (m: Member) => {
    const list = roster ?? [];
    const idx = list.findIndex((x) => x.id === m.id);
    await saveRosterMember(m, idx >= 0 ? idx : list.length);
    setRoster(idx >= 0 ? list.map((x) => (x.id === m.id ? m : x)) : [...list, m]);
    if (idx < 0) setChecked((prev) => new Set(prev).add(m.id));
  };

  const make = async () => {
    setBusy(true);
    try {
      const id = await createEvent(name.trim(), (roster ?? []).filter((m) => checked.has(m.id)));
      onCreated(id);
    } catch (e: any) {
      Alert.alert('Could not create event', String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      title="New Event"
      onClose={onClose}
      footer={<Btn title="Make Event" onPress={make} busy={busy} disabled={!name.trim() || !roster} />}
    >
      <Text style={s.label}>Event name</Text>
      <TextInput style={[s.input, { marginBottom: 16 }]} value={name} onChangeText={setName} placeholder="e.g. Mob 27" placeholderTextColor={colors.dim} />
      {roster ? (
        <MemberList
          members={roster}
          checked={checked}
          onToggle={toggle}
          onEdit={(m) => setEditing({ member: m })}
          onAdd={() => setEditing({ member: null })}
        />
      ) : <ActivityIndicator color={colors.accent} style={{ margin: 20 }} />}

      <MemberEditModal visible={!!editing} member={editing?.member ?? null} onSave={saveMember} onClose={() => setEditing(null)} />
    </Sheet>
  );
}
