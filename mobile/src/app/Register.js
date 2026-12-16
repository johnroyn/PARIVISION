import { useState } from "react";
import { ScrollView, Text } from "react-native";
import { useAuth } from "../lib/auth";
import { Button, Input, s } from "../lib/ui";

const fields = [
  ["name", "Full name"],
  ["email", "Email"],
  ["password", "Password (8 or more characters)"],
  ["password_confirmation", "Confirm password"],
];

export default function Register() {
  const { signIn } = useAuth();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit() {
    setBusy(true);
    setError("");
    try {
      await signIn("/register", form);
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
      {fields.map(([key, label]) => (
        <Input
          key={key}
          placeholder={label}
          secureTextEntry={key.startsWith("password")}
          autoCapitalize={key === "name" ? "words" : "none"}
          keyboardType={key === "email" ? "email-address" : "default"}
          value={form[key]}
          onChangeText={(value) => setForm((f) => ({ ...f, [key]: value }))}
        />
      ))}
      {!!error && <Text style={s.error}>{error}</Text>}
      <Button title="Create account" busy={busy} onPress={submit} />
    </ScrollView>
  );
}
