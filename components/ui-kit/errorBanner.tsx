import { Text, View } from "react-native";
import { colors, radius, spacing } from "../../theme";

export default function ErrorBanner({ message }: { message: string }) {
  if (!message) return null;

  return (
    <View
      style={{
        backgroundColor: colors.danger,
        padding: spacing.md,
        borderRadius: radius.md,
        marginBottom: spacing.md,
      }}
    >
      <Text style={{ color: "white", fontWeight: "600" }}>{message}</Text>
    </View>
  );
}
