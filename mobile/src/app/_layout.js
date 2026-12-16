import { Stack } from "expo-router";
import { ActivityIndicator, Text, View } from "react-native";
import { AuthProvider, useAuth } from "../lib/auth";
import { Button, s } from "../lib/ui";

function Screens() {
  const { user, loading, error, restore } = useAuth();

  if (loading) return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (error) {
    return (
      <View style={[s.screen, s.content, { justifyContent: "center" }]}>
        <Text style={s.error}>{error}</Text>
        <Button title="Try again" onPress={restore} />
      </View>
    );
  }

  return (
    <Stack>
      <Stack.Protected guard={!!user}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
<<<<<<< HEAD
        <Stack.Screen name="tasks/new" options={{ title: "New task" }} />
        <Stack.Screen name="tasks/edit" options={{ title: "Edit task" }} />
        <Stack.Screen name="tasks/[id]" options={{ title: "Task details" }} />
=======
        <Stack.Screen name="tasks/new" options={{ title: 'New task' }} />
        <Stack.Screen name="tasks/edit" options={{ title: 'Edit task' }} />
        <Stack.Screen name="tasks/[id]" options={{ title: 'Task details' }} />
>>>>>>> d57dc84b16e26c959bd3f4765ef0882afef3f3b7
      </Stack.Protected>
      <Stack.Protected guard={!user}>
        <Stack.Screen name="login" options={{ title: "Log in" }} />
        <Stack.Screen name="register" options={{ title: "Create account" }} />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <AuthProvider>
      <Screens />
    </AuthProvider>
  );
}
