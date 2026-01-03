import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import * as SecureStore from "expo-secure-store";
import { Pressable, Text, View } from "react-native";
import { colors, radius, spacing } from "../theme";

export default function Landing() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        justifyContent: "center",
        padding: spacing.lg,
        gap: spacing.lg,
      }}
    >
      {/* LOGO TWITTER */}
      <View style={{ alignItems: "center" }}>
        <Ionicons
          name="logo-twitter"
          size={72}
          color={colors.primary}
        />
      </View>

      {/* BENVENUTO */}
      <Text
        style={{
          fontSize: 28,
          color: colors.text,
          fontWeight: "bold",
          textAlign: "center",
        }}
      >
        Benvenuto
      </Text>

      {/* ESPLORA COME OSPITE */}
      <Pressable
        onPress={async () => {
          await SecureStore.deleteItemAsync("token");
          await SecureStore.deleteItemAsync("temp_token");
          router.replace("/(tabs)");
        }}
        style={{
          backgroundColor: colors.danger,
          padding: spacing.md,
          borderRadius: radius.md,
        }}
      >
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontWeight: "600",
          }}
        >
          Esplora come ospite
        </Text>
      </Pressable>

      {/* CREA ACCOUNT */}
      <Pressable
        onPress={() => router.push("/register")}
        style={{
          backgroundColor: colors.primary,
          padding: spacing.md,
          borderRadius: radius.lg,
        }}
      >
        <Text
          style={{
            color: "white",
            textAlign: "center",
            fontWeight: "600",
          }}
        >
          Crea account
        </Text>
      </Pressable>

      {/* LOGIN */}
      <Pressable
        onPress={() => router.push("/login")}
        style={{
          borderWidth: 1,
          borderColor: colors.border,
          padding: spacing.md,
          borderRadius: radius.lg,
        }}
      >
        <Text
          style={{
            color: colors.text,
            textAlign: "center",
            fontWeight: "500",
          }}
        >
          Accedi
        </Text>
      </Pressable>
    </View>
  );
}
