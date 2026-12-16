import { Link } from "expo-router";
import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { useAuth } from "../lib/auth";
import { Button, Input, s } from "../lib/ui";

export default function Login() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await signIn("/login", { email: email.trim(), password });
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  }

  return (
    <ScrollView
      style={s.screen}
      contentContainerStyle={s.content}
      keyboardShouldPersistTaps="handled"
    >
      <Input
        placeholder="Email"
        autoCapitalize="none"
        keyboardType="email-address"
        value={email}
        onChangeText={setEmail}
      />
      <Input
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Log in" busy={busy} onPress={submit} />
      <Link href="/register" style={s.link}>
        Create an account
      </Link>
    </ScrollView>
  );
}
