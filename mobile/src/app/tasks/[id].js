import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, RefreshControl, ScrollView, Text, View } from 'react-native';
import { api } from '../../lib/api';
import { Button, s } from '../../lib/ui';

export default function TaskDetails() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [task, setTask] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setTask((await api(`/tasks/${id}`)).task);
      setError('');
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, [id]);

  // Reload when coming back from the edit screen.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function toggleStatus() {
    setSaving(true);
    try {
      const status = task.status === 'done' ? 'pending' : 'done';
      setTask((await api(`/tasks/${id}`, { method: 'PATCH', body: { status } })).task);
      setError('');
    } catch (e) {
      setError(e.message);
    }
    setSaving(false);
  }

  function confirmDelete() {
    Alert.alert('Delete task', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await api(`/tasks/${id}`, { method: 'DELETE' });
            router.back();
          } catch (e) {
            setError(e.message);
          }
        },
      },
    ]);
  }

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
    >
      {!!error && <Text style={s.error}>{error}</Text>}
      {task && (
        <>
          <View style={s.card}>
            <Text style={s.title}>{task.title}</Text>
            <Text style={s.text}>{task.status === 'done' ? 'Done' : 'Pending'}</Text>
            <Text style={s.text}>{task.description || 'No description.'}</Text>
          </View>
          <Button title={task.status === 'done' ? 'Mark as pending' : 'Mark as done'} busy={saving} onPress={toggleStatus} />
          <Button
            title="Edit task"
            onPress={() => router.push({ pathname: '/tasks/edit', params: { id: task.id, title: task.title, description: task.description ?? '' } })}
          />
          <Button title="Delete task" onPress={confirmDelete} />
        </>
      )}
    </ScrollView>
  );
}
