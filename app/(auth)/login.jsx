import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { api } from "../../api/client";
import Button from "../../components/ui-kit/button";
import ErrorBanner from "../../components/ui-kit/errorBanner";
import Input from "../../components/ui-kit/input";
import { colors, spacing } from "../../theme";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async () => {
    setError("");

    if (!username || !password) {
      setError("Inserisci username e password");
      return;
    }

    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        username,
        password,
      });

      // Caso OTP
      if (res.data.temp_token) {
        await SecureStore.setItemAsync("temp_token", res.data.temp_token);
        router.push("/otp");
        return;
      }

      // Login
      await SecureStore.setItemAsync("token", res.data.token);
      router.replace("/(tabs)");
    } catch (err) {
      setError("Credenziali non valide");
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
        Accedi
      </Text>

      <ErrorBanner message={error} />

      <Input
        placeholder="Username"
        value={username}
        onChangeText={setUsername}
      />

      <Input
        placeholder="Password"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
      />

      <Button
        label="Sign in"
        onPress={handleLogin}
        loading={loading}
        disabled={loading}
      />

      <Pressable
        onPress={() => router.push("/register")}
        style={{ marginTop: spacing.md }}
      >
        <Text
          style={{
            textAlign: "center",
            color: colors.primary,
            fontWeight: "500",
          }}
        >
          Non hai un account? Registrati
        </Text>
      </Pressable>
    </View>
  );
}
