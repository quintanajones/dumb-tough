import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

/** Black splash: the quote, then "-Roger Alan Wade", then "-Josh Gable". Tap to skip. */
export function Splash({ onDone }: { onDone: () => void }) {
  const a = [useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current, useRef(new Animated.Value(0)).current];
  useEffect(() => {
    const fade = (v: Animated.Value) => Animated.timing(v, { toValue: 1, duration: 600, useNativeDriver: true });
    const anim = Animated.sequence([fade(a[0]), Animated.delay(700), fade(a[1]), Animated.delay(500), fade(a[2]), Animated.delay(1200)]);
    anim.start(({ finished }) => finished && onDone());
    return () => anim.stop();
  }, []);
  return (
    <Pressable style={st.wrap} onPress={onDone}>
      <Animated.Text style={[st.quote, { opacity: a[0] }]}>If You're Gonna Be Dumb, You Gotta Be Tough</Animated.Text>
      <Animated.Text style={[st.by, { opacity: a[1] }]}>-Roger Alan Wade</Animated.Text>
      <Animated.Text style={[st.by, { opacity: a[2] }]}>-Josh Gable</Animated.Text>
    </Pressable>
  );
}

const st = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#000', justifyContent: 'center', padding: 32 },
  quote: { color: '#fff', fontSize: 30, fontWeight: '800', lineHeight: 38, marginBottom: 24 },
  by: { color: '#fff', fontSize: 20, textAlign: 'right', marginTop: 8 },
});
