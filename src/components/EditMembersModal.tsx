import React, { useState } from 'react';
import { Alert } from 'react-native';
import { removeEventMember, upsertEventMember } from '../data';
import { EventMember, Member } from '../types';
import { MemberEditModal } from './MemberEditModal';
import { MemberList } from './MemberList';
import { Confirm, Sheet } from './ui';

export function EditMembersModal({ visible, eventId, eventName, members, onClose }: {
  visible: boolean; eventId: string; eventName: string; members: EventMember[]; onClose: () => void;
}) {
  const [editing, setEditing] = useState<{ member: Member | null } | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const [busy, setBusy] = useState(false);

  const doRemove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await removeEventMember(eventId, removing.id);
      setRemoving(null);
    } catch (e: any) {
      Alert.alert('Could not remove member', String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet visible={visible} title={`${eventName || 'Event'} Members`} onClose={onClose}>
      <MemberList
        members={members}
        onEdit={(m) => setEditing({ member: m })}
        onRemove={(m) => setRemoving(m)}
        onAdd={() => setEditing({ member: null })}
      />
      <MemberEditModal
        visible={!!editing}
        member={editing?.member ?? null}
        onSave={(m) => upsertEventMember(eventId, m)}
        onClose={() => setEditing(null)}
      />
      <Confirm
        visible={!!removing}
        message={`Remove ${removing?.name} from this event?`}
        onYes={doRemove}
        onNo={() => setRemoving(null)}
        busy={busy}
      />
    </Sheet>
  );
}
