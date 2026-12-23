import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Splash } from './src/screens/Splash';
import { Home } from './src/screens/Home';
import { Game } from './src/screens/Game';

type Screen = { name: 'splash' } | { name: 'home' } | { name: 'game'; eventId: string };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'splash' });
  const openEvent = (eventId: string) => setScreen({ name: 'game', eventId });

  if (screen.name === 'splash') {
    return (<><StatusBar style="light" hidden /><Splash onDone={() => setScreen({ name: 'home' })} /></>);
  }
  return (
    <SafeAreaProvider>
    <SafeAreaView style={st.safe}>
      <StatusBar style="light" />
      {screen.name === 'home'
        ? <Home onOpenEvent={openEvent} />
        : <Game key={screen.eventId} eventId={screen.eventId} onOpenEvent={openEvent} onLeave={() => setScreen({ name: 'home' })} />}
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#14161a' },
});
