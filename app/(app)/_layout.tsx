import { Tabs } from "expo-router";
import { Heart, Hospital, Search, ShieldAlert, User } from "lucide-react-native";
import React from "react";
import { Platform } from "react-native";

export default function AppLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#dc2626",
        tabBarInactiveTintColor: "#71717a",
        tabBarStyle: {
          backgroundColor: "#ffffff",
          borderTopWidth: 1,
          borderTopColor: "#f4f4f5",
          paddingBottom: Platform.OS === "ios" ? 24 : 12,
          paddingTop: 8,
          height: Platform.OS === "ios" ? 88 : 64,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "700",
        },
      }}
    >
      <Tabs.Screen
        name="(tabs)/index"
        options={{
          title: "Find Donors",
          tabBarIcon: ({ color, size }) => (
            <Search color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(tabs)/hospitals"
        options={{
          title: "Hospitals",
          tabBarIcon: ({ color, size }) => (
            <Hospital color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(tabs)/request"
        options={{
          title: "Request Blood",
          tabBarIcon: ({ color, size }) => (
            <ShieldAlert color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen
        name="(tabs)/profile"
        options={{
          title: "Donor Profile",
          tabBarIcon: ({ color, size }) => (
            <User color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
