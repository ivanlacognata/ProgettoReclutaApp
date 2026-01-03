
// Layout del gruppo “auth”
// Questo Stack contiene tutte le schermate di autenticazione.
// Ogni Stack.Screen dichiarato qui NON verrà mostrato subito,
// ma può essere *navigato* tramite router.push o router.replace.

// Stack qui significa:
// — Login
// — Register
// — (in futuro) OTP verifiche, recupero password, ecc.
// In uno Stack la navigazione è LIFO (Last In First Out): :contentReference[oaicite:1]{index=1}
//   es: login -> register -> back -> login

// In questo caso il layout crea una navigazione (navigator) tramite STACK sequenziale

import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
    </Stack>
  );
}
