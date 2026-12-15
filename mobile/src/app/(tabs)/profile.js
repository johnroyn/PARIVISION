import { useState } from "react";
import { Text, View } from "react-native";
import { useAuth } from "../../lib/auth";
import { Button, s } from "../../lib/ui";

export default function Profile() {
  const { user, logout } = useAuth();
  const [busy, setBusy] = useState(false);

  return (
    <View style={[s.screen, s.content]}>
      <View style={s.card}>
        <Text style={s.title}>{user?.name}</Text>
        <Text style={s.text}>{user?.email}</Text>
      </View>
      <Button
        title="Log out"
        busy={busy}
        onPress={() => {
          setBusy(true);
          logout();
        }}
      />
    </View>
  );
}
