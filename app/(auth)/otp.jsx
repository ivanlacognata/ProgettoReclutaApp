import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useState } from "react";
import { Text, View } from "react-native";

import { api } from "../../api/client";
import Button from "../../components/ui-kit/button";
import ErrorBanner from "../../components/ui-kit/errorBanner";
import Input from "../../components/ui-kit/input";
import { colors, spacing } from "../../theme";

export default function VerifyOtp() {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const verify = async () => {
    setError("");

    if (!code) {
      setError("Inserisci il codice OTP");
      return;
    }

    setLoading(true);

    try {
      const tempToken = await SecureStore.getItemAsync("temp_token");

      const res = await api.post("/auth/verify-otp", {
        temp_token: tempToken,
        otp_code: code,
      });

      await SecureStore.setItemAsync("token", res.data.token);
      await SecureStore.deleteItemAsync("temp_token");

      router.replace("/(tabs)");
    } catch {
      setError("Codice OTP non valido");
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
          fontSize: 24,
          color: colors.text,
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: spacing.sm,
        }}
      >
        Verifica OTP
      </Text>

      <Text
        style={{
          color: colors.textMuted,
          textAlign: "center",
          marginBottom: spacing.lg,
        }}
      >
        Inserisci il codice generato dalla tua app di autenticazione
      </Text>

      <ErrorBanner message={error} />

      <Input
        placeholder="123456"
        value={code}
        onChangeText={setCode}
      />

      <Button
        label="Verifica"
        onPress={verify}
        loading={loading}
        disabled={loading}
      />
    </View>
  );
}
