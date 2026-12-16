import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { api } from '../../lib/api';
import { Button, Input, s } from '../../lib/ui';

export default function EditTask() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const [title, setTitle] = useState(params.title ?? '');
  const [description, setDescription] = useState(params.description ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    setError('');
    try {
      await api(`/tasks/${params.id}`, { method: 'PATCH', body: { title, description } });
      router.back();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <Input placeholder="Title" value={title} onChangeText={setTitle} />
      <Input placeholder="Description (optional)" multiline value={description} onChangeText={setDescription} style={{ minHeight: 110, textAlignVertical: 'top' }} />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Save changes" busy={busy} onPress={save} />
    </ScrollView>
  );
}
