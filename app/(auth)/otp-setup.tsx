import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { api } from "../../api/client";
import Button from "../../components/ui-kit/button";
import ErrorBanner from "../../components/ui-kit/errorBanner";
import { colors, radius, spacing } from "../../theme";

export default function OtpSetup() {
  const { token } = useLocalSearchParams<{ token: string }>();

  const [secret, setSecret] = useState("");
  const [otpauthUrl, setOtpauthUrl] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        if (!token) {
          setError("Token mancante");
          setLoading(false);
          return;
        }

        await SecureStore.setItemAsync("temp_token", token);

        const res = await api.get("/auth/otp/setup", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        setSecret(res.data.secret);
        setOtpauthUrl(res.data.otpauth_url);
      } catch {
        setError("Impossibile configurare OTP");
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const openAuthenticator = async () => {
    if (!otpauthUrl) return;

    const supported = await Linking.canOpenURL(otpauthUrl);
    if (supported) {
      await Linking.openURL(otpauthUrl);
    } else {
      setError(
        "Authenticator non trovato. Usa il codice manuale."
      );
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
        Proteggi il tuo account
      </Text>

      <Text
        style={{
          color: colors.textMuted,
          textAlign: "center",
          marginBottom: spacing.lg,
        }}
      >
        Configura l’autenticazione a due fattori (OTP)
      </Text>

      <ErrorBanner message={error} />

      {!loading && (
        <>
          {/* CTA AUTOMATICA */}
          <Button
            label="Apri Google Authenticator"
            onPress={openAuthenticator}
          />

          {/* CODICE MANUALE */}
          <View
            style={{
              marginTop: spacing.lg,
              padding: spacing.md,
              backgroundColor: colors.surface,
              borderRadius: radius.md,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <Text
              style={{
                color: colors.textMuted,
                marginBottom: spacing.sm,
              }}
            >
              Oppure inserisci manualmente questo codice:
            </Text>

            <Text
              selectable
              style={{
                color: colors.text,
                fontFamily: "monospace",
                fontSize: 18,
                letterSpacing: 1,
              }}
            >
              {secret}
            </Text>
          </View>

          {/* CONTINUA */}
          <Pressable
            onPress={() => router.replace("/(auth)/otp")}
            style={{ marginTop: spacing.lg }}
          >
            <Text
              style={{
                textAlign: "center",
                color: colors.primary,
                fontWeight: "600",
              }}
            >
              Ho configurato → Continua
            </Text>
          </Pressable>
        </>
      )}
    </View>
  );
}
