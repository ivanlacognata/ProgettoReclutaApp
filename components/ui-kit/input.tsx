import { Text, TextInput, View } from "react-native";
import { colors, radius, spacing } from "../../theme";

type Props = {
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  secureTextEntry?: boolean;
  error?: string;
};

export default function Input({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  error,
}: Props) {
  return (
    <View style={{ marginBottom: spacing.md }}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textMuted}
        secureTextEntry={secureTextEntry}
        style={{
          backgroundColor: colors.surface,
          color: colors.text,
          padding: spacing.md,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: error ? colors.danger : colors.border,
          fontSize: 16,
        }}
      />

      {error && (
        <Text style={{ color: colors.danger, marginTop: 6 }}>
          {error}
        </Text>
      )}
    </View>
  );
}
