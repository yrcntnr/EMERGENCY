import { Tabs } from "expo-router";
import { useEffect } from "react";
import { Ionicons } from "@expo/vector-icons";
import { useTheme } from "@/src/theme/ThemeProvider";
import { useAuth } from "@/src/store/auth";

export default function TabsLayout() {
  const { c } = useTheme();
  const { user, loading, continueAsGuest } = useAuth();

  useEffect(() => {
    if (!loading && !user) continueAsGuest();
  }, [loading, user]);

  const icon = (name: keyof typeof Ionicons.glyphMap) =>
    ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size} color={color} />;

  return (
    <Tabs screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: c.brand,
      tabBarInactiveTintColor: c.onSurfaceTertiary,
      tabBarStyle: { backgroundColor: c.surfaceSecondary, borderTopColor: c.border, height: 62, paddingTop: 6, paddingBottom: 8 },
      tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
    }}>
      <Tabs.Screen name="index" options={{ title: "Settings", tabBarIcon: icon("options-outline") }} />
      <Tabs.Screen name="themes" options={{ title: "Themes", tabBarIcon: icon("color-palette-outline") }} />
      <Tabs.Screen name="testbed" options={{ title: "Keyboard", tabBarIcon: icon("keypad-outline") }} />
      <Tabs.Screen name="account" options={{ title: "Account", tabBarIcon: icon("person-circle-outline") }} />
    </Tabs>
  );
}
