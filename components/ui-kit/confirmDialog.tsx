import { Modal, Pressable, Text, View } from "react-native";
import { colors, radius, spacing } from "../../theme";

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  danger?: boolean;
};

export default function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "Conferma",
  cancelLabel = "Annulla",
  onConfirm,
  onCancel,
  danger,
}: Props) {
  return (
    <Modal transparent animationType="fade" visible={visible}>
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.6)",
          justifyContent: "center",
          padding: spacing.lg,
        }}
      >
        <View
          style={{
            backgroundColor: colors.surface,
            borderRadius: radius.lg,
            padding: spacing.lg,
          }}
        >
          <Text
            style={{
              color: colors.text,
              fontSize: 18,
              fontWeight: "bold",
              marginBottom: spacing.sm,
            }}
          >
            {title}
          </Text>

          <Text
            style={{
              color: colors.textMuted,
              marginBottom: spacing.lg,
            }}
          >
            {message}
          </Text>

          <View
            style={{
              flexDirection: "row",
              justifyContent: "flex-end",
              gap: spacing.md,
            }}
          >
            <Pressable onPress={onCancel}>
              <Text style={{ color: colors.textMuted }}>
                {cancelLabel}
              </Text>
            </Pressable>

            <Pressable onPress={onConfirm}>
              <Text
                style={{
                  color: danger ? colors.danger : colors.primary,
                  fontWeight: "600",
                }}
              >
                {confirmLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
