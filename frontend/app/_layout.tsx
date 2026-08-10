import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { LogBox } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { useIconFonts } from "@/src/hooks/use-icon-fonts";
import { SettingsProvider } from "@/src/store/settings";
import { AppThemeProvider } from "@/src/theme/ThemeProvider";
import { AuthProvider } from "@/src/store/auth";
import { PersonalizationProvider } from "@/src/store/personalization";

LogBox.ignoreAllLogs(true);
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [loaded, error] = useIconFonts();

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync();
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <SettingsProvider>
          <AppThemeProvider>
            <AuthProvider>
              <PersonalizationProvider>
                <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }} />
              </PersonalizationProvider>
            </AuthProvider>
          </AppThemeProvider>
        </SettingsProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
