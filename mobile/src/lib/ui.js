import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput } from 'react-native';

export function Button({ title, onPress, busy, disabled }) {
  return (
    <Pressable style={[s.button, (busy || disabled) && { opacity: 0.5 }]} onPress={onPress} disabled={busy || disabled}>
      {busy ? <ActivityIndicator color="#fff" /> : <Text style={s.buttonText}>{title}</Text>}
    </Pressable>
  );
}

export function Input({ style, ...props }) {
  return <TextInput style={[s.input, style]} placeholderTextColor="#7b8494" {...props} />;
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#f3f5f8' },
  content: { padding: 16, gap: 12 },
  card: { backgroundColor: '#fff', padding: 16, borderRadius: 10, gap: 6 },
  title: { fontSize: 18, fontWeight: '600', color: '#172033' },
  text: { fontSize: 15, color: '#4b5568' },
  input: { backgroundColor: '#fff', color: '#172033', borderWidth: 1, borderColor: '#cbd2dc', borderRadius: 8, padding: 12, fontSize: 16 },
  button: { backgroundColor: '#4338ca', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  link: { color: '#4338ca', textAlign: 'center', padding: 8 },
  error: { color: '#b91c1c' },
});
