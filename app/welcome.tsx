import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart, ShieldAlert, Users } from "lucide-react-native";
import React from "react";
import { Image, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function WelcomeScreen() {
  const handleSeekerMode = () => {
    // Navigate straight to tabs as a guest seeker
    router.replace("/(app)/(tabs)");
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <View className="flex-1 px-6 justify-between py-10">
        
        {/* Header Branding */}
        <View className="items-center mt-6">
          <View className="mb-4 h-16 w-16 items-center justify-center rounded-3xl bg-bloodzy-600 shadow-lg shadow-bloodzy-600/35">
            <Heart color="#ffffff" size={32} fill="#ffffff" />
          </View>
          <Text className="text-4xl font-black tracking-tight text-zinc-900">
            bloodzy
          </Text>
          <Text className="text-sm font-semibold tracking-widest text-bloodzy-600 uppercase mt-1">
            Emergency Network
          </Text>
        </View>

        {/* Feature Highlights */}
        <View className="space-y-6 my-auto py-10">
          <View className="flex-row items-center space-x-4 bg-bloodzy-50/50 p-4 rounded-3xl border border-bloodzy-100/40">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-bloodzy-100">
              <ShieldAlert size={24} color="#dc2626" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-base font-bold text-zinc-900">1-Minute Broadcast</Text>
              <Text className="text-sm text-zinc-500 mt-0.5">Send urgent blood requests instantly to nearby verified donors.</Text>
            </View>
          </View>

          <View className="flex-row items-center space-x-4 bg-bloodzy-50/50 p-4 rounded-3xl border border-bloodzy-100/40">
            <View className="h-12 w-12 items-center justify-center rounded-2xl bg-bloodzy-100">
              <Users size={24} color="#dc2626" />
            </View>
            <View className="flex-1 ml-3">
              <Text className="text-base font-bold text-zinc-900">Verified Donors & Hospitals</Text>
              <Text className="text-sm text-zinc-500 mt-0.5">Direct contact with live GPS-tracked donors and verified facilities.</Text>
            </View>
          </View>
        </View>

        {/* Action Triggers */}
        <View className="space-y-4">
          
          {/* Emergency Seeker Access */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={handleSeekerMode}
            className="w-full bg-bloodzy-600 py-4.5 rounded-[22px] items-center justify-center shadow-lg shadow-bloodzy-600/30 flex-row space-x-2"
          >
            <ShieldAlert size={20} color="#ffffff" />
            <Text className="text-white text-lg font-extrabold ml-1">
              Need Blood Now? (Seeker)
            </Text>
          </TouchableOpacity>

          {/* Registered Donor Access */}
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => router.push("/(auth)/login")}
            className="w-full border-2 border-zinc-900 py-4.5 rounded-[22px] items-center justify-center bg-white"
          >
            <Text className="text-zinc-900 text-lg font-extrabold">
              Donor Sign In / Sign Up
            </Text>
          </TouchableOpacity>

          <Text className="text-center text-xs text-zinc-400 mt-2 px-6">
            By accessing Bloodzy, you agree to our emergency donor terms and verify that you are acting in good faith.
          </Text>
        </View>

      </View>
    </SafeAreaView>
  );
}
