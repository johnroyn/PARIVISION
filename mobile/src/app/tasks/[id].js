import { useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, Text, View } from 'react-native';
import { api } from '../../lib/api';
import { Button, s } from '../../lib/ui';

export default function TaskDetails() {
  const { id } = useLocalSearchParams();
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
  
  useEffect(() => { load(); }, [load]);
  
  // Member 5: status update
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
        </>
      )}
    </ScrollView>
  );
}