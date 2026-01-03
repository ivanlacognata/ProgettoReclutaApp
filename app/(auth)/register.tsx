// Schermata Register
// Non è mostrata automaticamente all'avvio.
// Expo Router la “dichiara disponibile” qui,
// ma serve una navigazione esplicita (router.push/replace).
//
// Es: dalla login puoi chiamare:
// router.push('/(auth)/register')


import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { api } from "../../api/client";
import Button from "../../components/ui-kit/button";
import ErrorBanner from "../../components/ui-kit/errorBanner";
import Input from "../../components/ui-kit/input";
import { colors, spacing } from "../../theme";

export default function Register() {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setError("");

    if (!username || !email || !password || !confirm) {
      setError("Compila tutti i campi");
      return;
    }

    if (password.length < 8) {
      setError("La password deve avere almeno 8 caratteri");
      return;
    }

    if (password !== confirm) {
      setError("Le password non coincidono");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/register", {
        username,
        email,
        password,
      });

      await SecureStore.deleteItemAsync("temp_token");

      router.replace({
        pathname: "/(auth)/otp-setup",
        params: { token: res.data.token },
      });
    } catch (err: any) {
      setError(err?.response?.data?.error || "Registrazione fallita");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        justifyContent: "center",
        padding: spacing.lg,
      }}
    >
      <Text
        style={{
          fontSize: 26,
          color: colors.text,
          fontWeight: "bold",
          marginBottom: spacing.lg,
          textAlign: "center",
        }}
      >
        Crea account
      </Text>

      <ErrorBanner message={error} />

      <Input
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />

      <Input
        placeholder="Email"
        value={email}
        onChangeText={setEmail}
      />

      <Input
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Input
        placeholder="Conferma password"
        value={confirm}
        onChangeText={setConfirm}
        secureTextEntry
      />

      <Button
        label="Crea account"
        onPress={submit}
        loading={loading}
        disabled={loading}
      />

      <Pressable
        onPress={() => router.back()}
        style={{ marginTop: spacing.md }}
      >
        <Text
          style={{
            textAlign: "center",
            color: colors.primary,
            fontWeight: "500",
          }}
        >
          Hai già un account? Accedi
        </Text>
      </Pressable>
    </View>
  );
}
