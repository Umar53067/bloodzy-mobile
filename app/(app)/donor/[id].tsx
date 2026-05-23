import { useQuery } from "@tanstack/react-query";
import { useLocalSearchParams, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Calendar, Heart, MapPin, Phone, ShieldCheck, User } from "lucide-react-native";
import React from "react";
import { Alert, Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { getDonorById } from "../../../src/api/donors";
import Card from "../../../src/components/Card";
import Loading from "../../../src/components/Loading";
import { parseGeoJSONLocation } from "../../../src/utils/distance";

export default function DonorDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  // Fetch donor details via TanStack Query for automated caching/refetching
  const { data: donor, isLoading, error } = useQuery({
    queryKey: ["donor", id],
    queryFn: () => getDonorById(Number(id)),
    enabled: !!id,
  });

  const handleCall = () => {
    if (!donor?.phone) return;
    Linking.openURL(`tel:${donor.phone}`).catch(() => {
      Alert.alert("Dialer Error", "Direct dialing is not supported on this device.");
    });
  };

  if (isLoading) {
    return (
      <SafeAreaView className="flex-1 bg-white p-5 justify-center">
        <Loading type="spinner" />
      </SafeAreaView>
    );
  }

  if (error || !donor) {
    return (
      <SafeAreaView className="flex-1 bg-white p-6 items-center justify-center">
        <Text className="text-lg font-bold text-rose-600">Failed to load donor profile.</Text>
        <TouchableOpacity
          onPress={() => router.back()}
          className="mt-4 px-6 py-3 bg-zinc-900 rounded-full"
        >
          <Text className="text-white font-extrabold">Go Back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  const coords = parseGeoJSONLocation(donor.location);

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        
        {/* Top Header Card */}
        <View className="bg-bloodzy-600/10 px-6 pt-5 pb-8 rounded-b-[40px] items-center relative border-b border-bloodzy-100">
          
          {/* Back button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="absolute top-5 left-6"
          >
            <Text className="text-sm font-bold text-bloodzy-700">← Back</Text>
          </TouchableOpacity>

          <View className="mt-8 h-20 w-20 rounded-full bg-white border border-bloodzy-100 items-center justify-center shadow-md shadow-bloodzy-600/10 mb-4">
            <Text className="text-3xl font-black text-bloodzy-600">
              {donor.blood_group}
            </Text>
          </View>

          <Text className="text-2xl font-black text-zinc-900 text-center">
            {donor.name || "Verified Donor"}
          </Text>

          <View className="flex-row items-center space-x-1.5 mt-2 bg-white/70 px-3 py-1 rounded-full border border-bloodzy-100/50">
            <MapPin size={13} color="#dc2626" />
            <Text className="text-xs font-bold text-bloodzy-700 ml-0.5">
              {donor.city}
            </Text>
          </View>

          {/* Availability Status Badge */}
          <View className={`mt-4.5 px-4 py-1.5 rounded-full ${
            donor.available ? "bg-emerald-500 shadow-md shadow-emerald-500/20" : "bg-zinc-400"
          }`}>
            <Text className="text-xs font-black text-white uppercase tracking-wider">
              {donor.available ? "✓ Available to Donate Now" : "Currently Unavailable"}
            </Text>
          </View>
        </View>

        {/* Detailed Stats */}
        <View className="px-6 py-6 space-y-5">
          
          <Text className="text-xs font-black uppercase text-zinc-400 tracking-wider mb-1">
            Donor Details
          </Text>

          <Card variant="bordered">
            <View className="flex-row items-center justify-between pb-3.5 border-b border-zinc-100">
              <View className="flex-row items-center space-x-3">
                <User size={18} color="#71717a" />
                <Text className="text-sm font-bold text-zinc-500 ml-1">Age</Text>
              </View>
              <Text className="text-sm font-extrabold text-zinc-900">{donor.age} years old</Text>
            </View>

            <View className="flex-row items-center justify-between py-3.5 border-b border-zinc-100">
              <View className="flex-row items-center space-x-3">
                <User size={18} color="#71717a" />
                <Text className="text-sm font-bold text-zinc-500 ml-1">Gender</Text>
              </View>
              <Text className="text-sm font-extrabold text-zinc-900">{donor.gender}</Text>
            </View>

            <View className="flex-row items-center justify-between pt-3.5">
              <View className="flex-row items-center space-x-3">
                <Calendar size={18} color="#71717a" />
                <Text className="text-sm font-bold text-zinc-500 ml-1">Last Donation</Text>
              </View>
              <Text className="text-sm font-extrabold text-zinc-900">
                {donor.last_donation 
                  ? new Date(donor.last_donation).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) 
                  : "Never Donated"}
              </Text>
            </View>
          </Card>

          {/* Location Pin Details (Render Map if coordinates exist) */}
          {coords && (
            <View className="space-y-2">
              <Text className="text-xs font-black uppercase text-zinc-400 tracking-wider">
                Approximate Location
              </Text>
              <View className="h-48 rounded-[24px] overflow-hidden border border-zinc-200">
                <MapView
                  className="w-full h-full"
                  initialRegion={{
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                    latitudeDelta: 0.015,
                    longitudeDelta: 0.015,
                  }}
                  scrollEnabled={false}
                  zoomEnabled={false}
                >
                  <Marker
                    coordinate={{
                      latitude: coords.latitude,
                      longitude: coords.longitude,
                    }}
                    pinColor="#dc2626"
                  />
                </MapView>
              </View>
            </View>
          )}

          {/* Secure Emergency Guidelines */}
          <Card variant="flat" className="bg-bloodzy-50/40 border border-bloodzy-100/30">
            <View className="flex-row items-start space-x-3">
              <ShieldCheck size={20} color="#dc2626" className="mt-0.5" />
              <View className="flex-1 ml-2">
                <Text className="text-sm font-bold text-zinc-900">Emergency Call Etiquette</Text>
                <Text className="text-xs text-zinc-500 mt-1 leading-4.5">
                  1. Introduce yourself clearly and explain the patient's critical condition.{"\n"}
                  2. Mention the hospital name and exact blood group required.{"\n"}
                  3. Verify their eligibility status before they coordinate travel.
                </Text>
              </View>
            </View>
          </Card>

        </View>
      </ScrollView>

      {/* Immediate Dial Touch Target Bottom Bar */}
      <View className="border-t border-zinc-150 p-5 bg-white">
        <TouchableOpacity
          onPress={handleCall}
          activeOpacity={0.9}
          className="w-full bg-emerald-500 py-4.5 rounded-[22px] items-center justify-center shadow-lg shadow-emerald-500/35 flex-row space-x-2"
        >
          <Phone size={20} color="#ffffff" />
          <Text className="text-white text-lg font-extrabold ml-1.5">
            Call Donor ({donor.phone})
          </Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}
