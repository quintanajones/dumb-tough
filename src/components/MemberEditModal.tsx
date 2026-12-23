import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { newId, uploadPhotoIfLocal } from '../data';
import { Member } from '../types';
import { Avatar } from './Avatar';
import { Btn, Sheet, colors, s } from './ui';

/** Edit (or create, when member is null) a member's name and photo. */
export function MemberEditModal({ visible, member, onSave, onClose }: {
  visible: boolean;
  member: Member | null;
  onSave: (m: Member) => Promise<void>;
  onClose: () => void;
}) {
  const [name, setName] = useState('');
  const [photo, setPhoto] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) {
      setName(member?.name ?? '');
      setPhoto(member?.photo ?? '');
    }
  }, [visible, member]);

  const pick = async () => {
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 0.5,
    });
    if (!res.canceled && res.assets[0]) setPhoto(res.assets[0].uri);
  };

  const save = async () => {
    setBusy(true);
    try {
      const uploaded = await uploadPhotoIfLocal(photo);
      await onSave({ id: member?.id ?? newId(), name: name.trim(), photo: uploaded });
      onClose();
    } catch (e: any) {
      Alert.alert('Could not save member', String(e?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      visible={visible}
      title={member ? 'Edit Member' : 'Add Member'}
      onClose={onClose}
      footer={<Btn title="OK" onPress={save} busy={busy} disabled={!name.trim()} />}
    >
      <View style={{ alignItems: 'center', gap: 10, marginBottom: 16 }}>
        <Pressable onPress={pick}>
          {photo ? <Avatar photo={photo} size={110} border={colors.accent} /> : (
            <View style={{ width: 110, height: 110, borderRadius: 55, borderWidth: 2, borderStyle: 'dashed', borderColor: colors.dim, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: colors.dim }}>No photo</Text>
            </View>
          )}
        </Pressable>
        <Btn title={photo ? 'Change Photo' : 'Choose Photo'} kind="plain" small onPress={pick} />
      </View>
      <Text style={s.label}>Name</Text>
      <TextInput style={s.input} value={name} onChangeText={setName} placeholder="Name" placeholderTextColor={colors.dim} />
    </Sheet>
  );
}
