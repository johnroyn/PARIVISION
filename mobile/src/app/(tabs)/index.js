import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, Text, View } from 'react-native';
import { api } from '../../lib/api';
import { Button, s } from '../../lib/ui';

export default function Tasks() {
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  const load = useCallback(async () => {
    try {
      setTasks((await api('/tasks')).tasks);
      setError('');
    } catch (e) {
      setError(e.message);
    }
    setLoading(false);
  }, []);

  // Reload every time this screen is shown again.
  useFocusEffect(useCallback(() => { load(); }, [load]));

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const shown = filter === 'all' ? tasks : tasks.filter((t) => t.status === filter);

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;

  return (
    <View style={s.screen}>
      <FlatList
        data={shown}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={s.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}
        ListHeaderComponent={
          <View style={{ gap: 8 }}>
            <Button title="New task" onPress={() => router.push('/tasks/new')} />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {['all', 'pending', 'done'].map((f) => (
                <Pressable
                  key={f}
                  onPress={() => setFilter(f)}
                  style={{ paddingVertical: 6, paddingHorizontal: 14, borderRadius: 16, backgroundColor: filter === f ? '#4338ca' : '#e3e7ee' }}
                >
                  <Text style={{ color: filter === f ? '#fff' : '#172033', textTransform: 'capitalize' }}>{f}</Text>
                </Pressable>
              ))}
            </View>
            {!!error && <Text style={s.error}>{error} Pull down to retry.</Text>}
          </View>
        }
        ListEmptyComponent={!error && <Text style={s.text}>{filter === 'all' ? 'No tasks yet. Tap “New task” to add one.' : `No ${filter} tasks.`}</Text>}
        renderItem={({ item }) => (
          <Pressable style={s.card} onPress={() => router.push(`/tasks/${item.id}`)}>
            <Text style={s.title}>{item.title}</Text>
            <Text style={s.text}>{item.status === 'done' ? 'Done' : 'Pending'}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}
