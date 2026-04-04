import { Tabs, useLocalSearchParams } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useState, useEffect } from "react";
import AccountUpgradeModal from "@/components/AccountUpgradeModal";
import CongratsModal from "@/components/CongratsModal";

export default function HomeLayout() {
  const { showUpgrade } = useLocalSearchParams<{ showUpgrade?: string }>();
  const [congratsVisible, setCongratsVisible] = useState(false);
  const [upgradeVisible, setUpgradeVisible] = useState(false);

  useEffect(() => {
    if (showUpgrade === "true") {
      setCongratsVisible(true);
    }
  }, [showUpgrade]);

  return (
    <>
      <Tabs
        screenOptions={{
          lazy: true,
          headerShown: false,
          tabBarActiveTintColor: "#C4A882",
          tabBarInactiveTintColor: "#C4C3C0",
          tabBarStyle: {
            backgroundColor: "#FFFFFF",
            borderTopColor: "#E5E5E3",
            borderTopWidth: 1,
            height: 84,
            paddingBottom: 26,
            paddingTop: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: -1 },
            shadowOpacity: 0.06,
            shadowRadius: 4,
            elevation: 4,
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: "600",
            letterSpacing: 0.2,
            marginTop: 2,
          },
        }}
      >
        <Tabs.Screen
          name="home"
          options={{
            title: "Home",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="home-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="other"
          options={{
            title: "History",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="time-outline" size={size} color={color} />
            ),
          }}
        />
        <Tabs.Screen
          name="profile"
          options={{
            title: "Profile",
            tabBarIcon: ({ color, size }) => (
              <Ionicons name="person-outline" size={size} color={color} />
            ),
          }}
        />
      </Tabs>

      <CongratsModal
        visible={congratsVisible}
        onContinue={() => {
          setCongratsVisible(false);
          setUpgradeVisible(true);
        }}
      />

      <AccountUpgradeModal
        visible={upgradeVisible}
        onDismiss={() => setUpgradeVisible(false)}
      />
    </>
  );
}
