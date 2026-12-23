import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LoadEventModal } from '../components/LoadEventModal';
import { NewEventModal } from '../components/NewEventModal';
import { Btn, colors } from '../components/ui';

export function Home({ onOpenEvent }: { onOpenEvent: (id: string) => void }) {
  const [modal, setModal] = useState<'new' | 'load' | null>(null);
  const configured = !!process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID;
  return (
    <View style={st.wrap}>
      <Text style={st.title}>Dumb{'\n'}&amp; Tough</Text>
      <Text style={st.sub}>Weak ↔ Strong · Dumb ↔ Smrt</Text>
      <View style={{ gap: 14, width: '100%', maxWidth: 320 }}>
        <Btn title="New Event" onPress={() => setModal('new')} />
        <Btn title="Load Event" kind="plain" onPress={() => setModal('load')} />
      </View>
      {!configured && <Text style={st.warn}>Firebase isn't configured yet — copy .env.example to .env and fill it in.</Text>}
      <NewEventModal visible={modal === 'new'} onClose={() => setModal(null)} onCreated={(id) => { setModal(null); onOpenEvent(id); }} />
      <LoadEventModal visible={modal === 'load'} onClose={() => setModal(null)} onLoad={(id) => { setModal(null); onOpenEvent(id); }} />
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center', padding: 24 },
  title: { color: colors.text, fontSize: 48, fontWeight: '900', textAlign: 'center', lineHeight: 52 },
  sub: { color: colors.dim, fontSize: 15, marginTop: 10, marginBottom: 40 },
  warn: { color: colors.danger, marginTop: 30, textAlign: 'center' },
});
