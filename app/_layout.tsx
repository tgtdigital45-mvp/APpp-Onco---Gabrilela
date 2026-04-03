import "react-native-url-polyfill/auto";
import { Stack, useRouter, useSegments, useRootNavigationState } from "expo-router";
import { useEffect, useState } from "react";
import { supabase } from "../src/lib/supabase";
import "../global.css";

export default function RootLayout() {
  const [session, setSession] = useState<any>(undefined);
  const segments = useSegments();
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
  }, []);

  useEffect(() => {
    // Só navega se o Navigator estiver pronto e a sessão foi verificada
    if (!rootNavigationState?.key || session === undefined) return;

    const inAuthGroup = segments[0] === "(auth)";

    if (!session && !inAuthGroup) {
      // Redireciona para login se não estiver logado e não estiver nas pastas de auth
      router.replace("/login");
    } else if (session && inAuthGroup) {
      // Redireciona para a home se já estiver logado e estiver tentando acessar o auth
      router.replace("/(tabs)");
    }
  }, [session, segments, rootNavigationState?.key]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
    </Stack>
  );
}
