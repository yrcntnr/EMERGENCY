import { Redirect } from "expo-router";
import { View, ActivityIndicator } from "react-native";
import { useSettings } from "@/src/store/settings";
import { useTheme } from "@/src/theme/ThemeProvider";

export default function Index() {
  const { ready, onboarded } = useSettings();
  const { c } = useTheme();

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: c.surface, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator color={c.brand} size="large" />
      </View>
    );
  }
  return <Redirect href={onboarded ? "/(tabs)" : "/onboarding"} />;
}
