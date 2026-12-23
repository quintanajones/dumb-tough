import React from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text,
  View, ViewStyle,
} from 'react-native';

export const colors = {
  bg: '#14161a',
  panel: '#1f232a',
  line: '#353b45',
  text: '#f2f2f2',
  dim: '#a4abb6',
  accent: '#ffb627',
  danger: '#e5484d',
};

type BtnProps = {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'plain' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  style?: ViewStyle;
  small?: boolean;
  label?: string;
  /** Shown instead of the title text, e.g. an icon. */
  icon?: React.ReactNode;
};

export function Btn({ title, onPress, kind = 'primary', disabled, busy, style, small, label, icon }: BtnProps) {
  const bg = kind === 'primary' ? colors.accent : kind === 'danger' ? colors.danger : colors.line;
  const fg = kind === 'primary' ? '#111' : colors.text;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled || busy}
      style={({ pressed }) => [
        s.btn, small && s.btnSmall, { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.75 : 1 }, style,
      ]}
    >
      {busy ? <ActivityIndicator color={fg} /> : icon ?? (
        <Text style={[s.btnText, small && s.btnTextSmall, { color: fg }]}>{title}</Text>
      )}
    </Pressable>
  );
}

/** Centred modal window with a title and a close (×) button. */
export function Sheet({ visible, title, onClose, children, footer }: {
  visible: boolean; title: string; onClose: () => void; children: React.ReactNode; footer?: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={s.backdrop}>
        <View style={s.sheet}>
          <View style={s.header}>
            <Text style={[s.title, { flexShrink: 1, marginRight: 12 }]} numberOfLines={1}>{title}</Text>
            <Pressable onPress={onClose} hitSlop={12} accessibilityLabel="Close">
              <Text style={s.close}>×</Text>
            </Pressable>
          </View>
          <View style={s.body}>{children}</View>
          {footer ? <View style={s.footer}>{footer}</View> : null}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/** "Are you sure?" pop-up. */
export function Confirm({ visible, message, onYes, onNo, busy }: {
  visible: boolean; message: string; onYes: () => void; onNo: () => void; busy?: boolean;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onNo}>
      <View style={s.backdrop}>
        <View style={[s.sheet, s.confirm]}>
          <Text style={s.title}>Are you sure?</Text>
          <Text style={s.confirmMsg}>{message}</Text>
          <View style={s.row}>
            <Btn title="Cancel" kind="plain" onPress={onNo} style={{ flex: 1 }} />
            <Btn title="Delete" kind="danger" onPress={onYes} busy={busy} style={{ flex: 1 }} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export const s = StyleSheet.create({
  btn: { paddingVertical: 12, paddingHorizontal: 18, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  btnSmall: { paddingVertical: 6, paddingHorizontal: 12, borderRadius: 8 },
  btnText: { fontSize: 16, fontWeight: '700' },
  btnTextSmall: { fontSize: 14 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 16 },
  sheet: { backgroundColor: colors.panel, borderRadius: 14, maxHeight: '90%', overflow: 'hidden' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line,
  },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  close: { color: colors.dim, fontSize: 28, lineHeight: 28 },
  body: { padding: 16, flexShrink: 1 },
  footer: { padding: 16, borderTopWidth: 1, borderTopColor: colors.line },
  confirm: { padding: 20, gap: 14 },
  confirmMsg: { color: colors.dim, fontSize: 15 },
  row: { flexDirection: 'row', gap: 10 },
  label: { color: colors.dim, fontSize: 13, fontWeight: '600', marginBottom: 6, textTransform: 'uppercase' },
  input: {
    backgroundColor: colors.bg, color: colors.text, borderRadius: 8, borderWidth: 1, borderColor: colors.line,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 16,
  },
  empty: { color: colors.dim, textAlign: 'center', paddingVertical: 20 },
});
