// Layout delle Tab principali
// Questo file definisce la *tab bar* dell’app.
// Ogni Tabs.Screen qui definito corrisponde a:
// — una voce nella tab bar in basso
// — una schermata visibile quando l’utente tocca la tab

// Esempio:
// name="index"      → Tab Home
// name="profile"    → Tab Profile

// Nota importante:
// Questo layout NON fa il redirect automatico:
// per mandare l’utente qui dopo il login,
// fare manualmente via router.replace('/(tabs)'). :contentReference[oaicite:3]{index=3}


// In questo caso il layout crea una navigazione (navigator) tramite TAB parallela

import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import { colors } from "../../theme";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        // STILE TAB BAR
        tabBarStyle: {
          backgroundColor: colors.bg,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        },

        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,

        // MOSTRA LABEL
        tabBarShowLabel: true,
        tabBarLabelStyle: {
          fontSize: 11,
          marginBottom: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="likes"
        options={{
          title: "Likes",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="heart-outline" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="profile"
        options={{
          title: "Profilo",
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
