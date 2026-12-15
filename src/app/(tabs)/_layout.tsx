import { Tabs } from "expo-router";
import { Award, Calendar, Clock, FileText, Home, type LucideIcon } from "lucide-react-native";
import type { ColorValue } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "@/shared/ui/theme";

function renderTabIcon(IconComponent: LucideIcon, fallbackColor: string) {
  return function TabBarIcon({ color, size }: { color: ColorValue; size: number }) {
    const resolvedColor = typeof color === "string" ? color : fallbackColor;
    return <IconComponent size={size} color={resolvedColor} />;
  };
}

export default function GuruTabsLayout() {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const bottomPadding = Math.max(insets.bottom, theme.spacing.xs);
  const extraBottom = Math.max(insets.bottom - theme.spacing.xs, 0);

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarHideOnKeyboard: true,
        tabBarLabelStyle: {
          fontFamily: theme.fontFamily.sansSemiBold,
          fontSize: theme.typography.caption.fontSize,
        },
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
          borderTopWidth: theme.borderWidths.hairline,
          borderTopLeftRadius: theme.radii.xl,
          borderTopRightRadius: theme.radii.xl,
          minHeight: theme.touchTarget.tabBar + extraBottom,
          paddingTop: theme.spacing.xxs,
          paddingBottom: bottomPadding,
          paddingLeft: insets.left,
          paddingRight: insets.right,
        },
        headerStyle: {
          backgroundColor: theme.card,
        },
        headerTitleStyle: {
          fontFamily: theme.fontFamily.displaySemiBold,
        },
        headerTintColor: theme.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Beranda",
          headerShown: false,
          tabBarIcon: renderTabIcon(Home, theme.primary),
        }}
      />
      <Tabs.Screen
        name="absensi"
        options={{
          title: "Absensi",
          headerShown: false,
          tabBarIcon: renderTabIcon(Clock, theme.primary),
        }}
      />
      <Tabs.Screen
        name="daily-reports"
        options={{
          title: "Daily Report",
          headerShown: false,
          tabBarIcon: renderTabIcon(FileText, theme.primary),
        }}
      />
      <Tabs.Screen
        name="rapors"
        options={{
          title: "Rapor",
          headerShown: false,
          tabBarIcon: renderTabIcon(Award, theme.primary),
        }}
      />
      <Tabs.Screen
        name="rencana"
        options={{
          title: "Rencana",
          headerShown: false,
          tabBarIcon: renderTabIcon(Calendar, theme.primary),
        }}
      />
    </Tabs>
  );
}
