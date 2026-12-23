import React, { useEffect, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { moveMember } from '../data';
import { EventMember } from '../types';
import { Avatar } from './Avatar';
import { Btn, Sheet, colors, s } from './ui';

type Step = -2 | -1 | 0 | 1 | 2;
const STEPS: Step[] = [-2, -1, 0, 1, 2];

/** Opened by tapping a member: move them up to two points on each axis, with a description. */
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
          </View>
          <Choice value={dx} onChange={setDx} low="Weak" high="Tough" />
          <View style={{ height: 12 }} />
          <Choice value={dy} onChange={setDy} low="Dumb" high="Smrt" />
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

/** Five options: +2 low, +1 low, 0, +1 high, +2 high (low moves toward the negative end of the axis). */
function Choice({ value, onChange, low, high }: { value: Step; onChange: (v: Step) => void; low: string; high: string }) {
  return (
    <View style={st.seg}>
      {STEPS.map((v) => {
        const on = value === v;
        const word = v < 0 ? low : v > 0 ? high : '';
        return (
          <Pressable
            key={v}
            onPress={() => onChange(v)}
            accessibilityLabel={v === 0 ? 'No change' : `+${Math.abs(v)} ${word}`}
            style={[st.segItem, on && st.segOn]}
          >
            <Text style={[st.segNum, on && st.segTextOn]}>{v === 0 ? '0' : `+${Math.abs(v)}`}</Text>
            {!!word && <Text style={[st.segText, on && st.segTextOn]}>{word}</Text>}
          </Pressable>
        );
      })}
    </View>
  );
}

const st = StyleSheet.create({
  head: { alignItems: 'center', marginBottom: 14 },
  seg: { flexDirection: 'row', borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: colors.line },
  segItem: { flex: 1, minHeight: 52, paddingVertical: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.bg, borderLeftWidth: 1, borderLeftColor: colors.line },
  segOn: { backgroundColor: colors.accent },
  segNum: { color: colors.text, fontWeight: '900', fontSize: 16 },
  segText: { color: colors.text, fontWeight: '700', fontSize: 12 },
  segTextOn: { color: '#111' },
});
