import { Tabs } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function TabLayout() {
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#7DD3FC",
        tabBarInactiveTintColor: "#CBD5E1",

        tabBarStyle: {
          backgroundColor: "rgba(35, 45, 60, 0.70)",
          borderRadius: 22,
          borderWidth: 1,
          borderTopWidth: 1,
          borderColor: "rgba(255, 255, 255, 0.35)",
          borderTopColor: "rgba(255, 255, 255, 0.35)",

          marginHorizontal: 12,
          marginBottom: Math.max(insets.bottom, 8),
          marginTop: 0,

          height: 66,
          paddingTop: 8,
          paddingBottom: 8,

          elevation: 0,
          shadowOpacity: 0,
        },

        sceneStyle: {
          backgroundColor: "transparent",
        },

        tabBarLabelStyle: {
          fontSize: 10,
          fontFamily: "Poppins_500Medium",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Calculadora",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="calculator-outline"
              color={focused ? "#7DD3FC" : "#CBD5E1"}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="scientific"
        options={{
          title: "Científica",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="flask-outline"
              color={focused ? "#7DD3FC" : "#CBD5E1"}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="history"
        options={{
          title: "Histórico",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="time-outline"
              color={focused ? "#7DD3FC" : "#CBD5E1"}
              size={size}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="settings"
        options={{
          title: "Ajustes",
          tabBarIcon: ({ focused, size }) => (
            <Ionicons
              name="settings-outline"
              color={focused ? "#7DD3FC" : "#CBD5E1"}
              size={size}
            />
          ),
        }}
      />
    </Tabs>
  );
}
