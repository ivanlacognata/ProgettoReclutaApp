import { View } from "react-native";
import { colors, spacing } from "../../theme";

type Props = {
  children: React.ReactNode;
};

export function Screen({ children }: Props) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.bg,
        padding: spacing.lg,
      }}
    >
      {children}
    </View>
  );
}
