import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { moveMember } from '../data';
import { EventMember } from '../types';
import { Avatar } from './Avatar';
import { Btn, Sheet, colors, s } from './ui';

type Step = -1 | 0 | 1;

/** Opened by tapping a member: add (or take away) one point on each axis, with a description. */
export function AdjustModal({ eventId, member, onClose }: {
  eventId: string; member: EventMember | null; onClose: () => void;
}) {
  const [dx, setDx] = useState<Step>(0);
  const [dy, setDy] = useState<Step>(0);
  const [desc, setDesc] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { setDx(0); setDy(0); setDesc(''); }, [member?.id]);

  const ok = async () => {
    if (!member) return;
    setBusy(true);
    try {
      await moveMember(eventId, member.id, dx, dy, desc.trim());
      onClose();
    } catch (e: any) {
      Alert.alert('Could not save', String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      visible={!!member}
      title={member?.name ?? ''}
      onClose={onClose}
      footer={<Btn title="OK" onPress={ok} busy={busy} disabled={dx === 0 && dy === 0} />}
    >
      {member && (
        <>
          <View style={st.head}>
            <Avatar photo={member.photo} size={64} border={colors.accent} />
            <Text style={st.pos}>Now at {member.x}, {member.y}</Text>
          </View>
          <Text style={s.label}>Weak ↔ Strong (x)</Text>
          <Choice value={dx} onChange={setDx} labels={['−1 Weaker', '0', '+1 Stronger']} />
          <Text style={[s.label, { marginTop: 14 }]}>Dumb ↔ Smrt (y)</Text>
          <Choice value={dy} onChange={setDy} labels={['−1 Dumber', '0', '+1 Smrter']} />
          <Text style={[s.label, { marginTop: 14 }]}>What happened?</Text>
          <TextInput
            style={[s.input, { minHeight: 70, textAlignVertical: 'top' }]}
            value={desc}
            onChangeText={setDesc}
            placeholder="Short description"
            placeholderTextColor={colors.dim}
            multiline
            maxLength={200}
          />
        </>
      )}
    </Sheet>
  );
}

function Choice({ value, onChange, labels }: { value: Step; onChange: (v: Step) => void; labels: [string, string, string] }) {
  const steps: Step[] = [-1, 0, 1];
  return (
    <View style={st.seg}>
      {steps.map((v, i) => (
        <Pressable key={v} onPress={() => onChange(v)} style={[st.segItem, value === v && st.segOn]}>
          <Text style={[st.segText, value === v && { color: '#111' }]}>{labels[i]}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const st = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  pos: { color: colors.dim, fontSize: 15 },
  seg: { flexDirection: 'row', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  segItem: { flex: 1, paddingVertical: 10, alignItems: 'center', backgroundColor: colors.bg },
  segOn: { backgroundColor: colors.accent },
  segText: { color: colors.text, fontWeight: '700', fontSize: 14 },
});
