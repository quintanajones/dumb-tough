import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AnnalEntry, EventMember } from '../types';
import { Compass, extentFor } from './Compass';
import { Btn, colors } from './ui';

/** The whole event, first entry to last, plays in this long. */
const PLAY_MS = 20000;
/** Short pauses before the first move and after the last. */
const LEAD_MS = 1000;
const TAIL_MS = 1500;

type Frame = { at: number; positions: Record<string, { x: number; y: number }>; present: Set<string> };

/**
 * Turn the annals into a timeline of member positions.
 * Everyone starts at 0,0; members who joined later appear when they joined.
 */
function buildTimeline(entries: AnnalEntry[], members: EventMember[]) {
  const sorted = [...entries].sort((a, b) => a.createdAt - b.createdAt);
  const idFor = (e: AnnalEntry) =>
    (e.memberId && members.some((m) => m.id === e.memberId) ? e.memberId : undefined) ??
    members.find((m) => m.name === e.memberName)?.id;

  const joinedLate = new Set(
    sorted.filter((e) => e.kind === 'member' && e.description === 'Joined the event').map(idFor).filter(Boolean) as string[],
  );
  const origin = () => Object.fromEntries(members.map((m) => [m.id, { x: 0, y: 0 }]));
  const start = { positions: origin(), present: new Set(members.map((m) => m.id).filter((id) => !joinedLate.has(id))) };
  const positions: Frame['positions'] = origin();
  const present = new Set(start.present);

  const frames: Frame[] = [];
  for (const e of sorted) {
    const id = idFor(e);
    if (!id) continue;
    if (e.kind === 'member' && e.description === 'Joined the event') present.add(id);
    if (e.kind === 'move') {
      positions[id] = { x: e.x ?? positions[id].x + (e.dx ?? 0), y: e.y ?? positions[id].y + (e.dy ?? 0) };
      present.add(id);
    }
    frames.push({ at: e.createdAt, positions: { ...positions }, present: new Set(present) });
  }
  // One steady zoom that fits every position the replay will visit.
  const extent = extentFor(frames.flatMap((f) => Object.values(f.positions)));
  return { frames, start, extent };
}

const stamp = (ms: number) => {
  const d = new Date(ms);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`;
};

export function ReplayModal({ visible, entries, members, onClose }: {
  visible: boolean; entries: AnnalEntry[]; members: EventMember[]; onClose: () => void;
}) {
  const { frames, start, extent } = useMemo(() => buildTimeline(entries, members), [entries, members]);
  const [elapsed, setElapsed] = useState(0);
  const [run, setRun] = useState(0);
  const raf = useRef<number | null>(null);

  const first = frames[0]?.at ?? Date.now();
  const last = frames[frames.length - 1]?.at ?? first;
  const span = last - first;
  const total = LEAD_MS + PLAY_MS + TAIL_MS;

  useEffect(() => {
    if (!visible) return;
    setElapsed(0);
    const t0 = Date.now();
    const tick = () => {
      const e = Date.now() - t0;
      setElapsed(Math.min(e, total));
      if (e < total) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => { if (raf.current != null) cancelAnimationFrame(raf.current); };
  }, [visible, run]);

  // Map animation time onto event time (0–20 s ⇒ first–last entry).
  const playT = Math.max(0, Math.min(PLAY_MS, elapsed - LEAD_MS));
  const fraction = PLAY_MS ? playT / PLAY_MS : 1;
  let shown: { positions: Frame['positions']; present: Set<string> } = start;
  let clock = first;
  if (frames.length && elapsed >= LEAD_MS) {
    if (span > 0) {
      clock = first + fraction * span;
      for (const f of frames) if (f.at <= clock) shown = f;
    } else {
      // Everything happened at once (or just one entry): step through evenly.
      const n = Math.min(frames.length, Math.floor(fraction * frames.length) + 1);
      shown = frames[n - 1];
      clock = first;
    }
  }

  const replayMembers: EventMember[] = members
    .filter((m) => shown.present.has(m.id))
    .map((m) => ({ ...m, ...(shown.positions[m.id] ?? { x: 0, y: 0 }) }));
  const done = elapsed >= total;

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <SafeAreaView style={st.wrap}>
        <View style={st.header}>
          <Text style={st.title}>Replay</Text>
          <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close replay">
            <Text style={st.close}>×</Text>
          </Pressable>
        </View>
        {frames.length === 0 ? (
          <Text style={st.empty}>Nothing to replay yet.</Text>
        ) : (
          <Compass members={replayMembers} extent={extent} />
        )}
        <View style={st.footer}>
          <View style={st.track}><View style={[st.bar, { width: `${(elapsed / total) * 100}%` }]} /></View>
          <Text style={st.clock}>{frames.length ? stamp(clock) : ''}</Text>
          {done && frames.length > 0 && <Btn title="Play again" kind="plain" small onPress={() => setRun((r) => r + 1)} />}
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  close: { color: colors.dim, fontSize: 28, lineHeight: 28 },
  empty: { flex: 1, color: colors.dim, textAlign: 'center', textAlignVertical: 'center', paddingTop: 80 },
  footer: { alignItems: 'center', gap: 10, padding: 16, borderTopWidth: 1, borderTopColor: colors.line, minHeight: 110 },
  track: { alignSelf: 'stretch', height: 4, borderRadius: 2, backgroundColor: colors.line, overflow: 'hidden' },
  bar: { height: 4, backgroundColor: colors.accent },
  clock: { color: colors.text, fontSize: 20, fontWeight: '800' },
});
