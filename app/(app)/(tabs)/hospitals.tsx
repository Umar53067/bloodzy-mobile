import { useQuery } from "@tanstack/react-query";
import { StatusBar } from "expo-status-bar";
import { Award, Building2, CheckCircle2, Heart, Hospital, MapPin, Phone, Search } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Alert, Linking, ScrollView, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { getHospitals } from "../../../src/api/hospitals";
import Card from "../../../src/components/Card";
import EmptyState from "../../../src/components/EmptyState";
import Loading from "../../../src/components/Loading";
import { useAuth } from "../../../src/features/auth/authHooks";

export default function HospitalsScreen() {
  const { profile } = useAuth();
  
  // Filtering states
  const [citySearch, setCitySearch] = useState<string>("");
  const [bloodBankOnly, setBloodBankOnly] = useState<boolean>(false);
  const [emergencyOnly, setEmergencyOnly] = useState<boolean>(false);

  // Set city search based on logged-in user preset
  useEffect(() => {
    if (profile?.city) {
      setCitySearch(profile.city);
    }
  }, [profile]);

  // Sync server state using TanStack Query for instant client caching
  const { data: hospitals = [], isLoading, error } = useQuery({
    queryKey: ["hospitals", citySearch, bloodBankOnly, emergencyOnly],
    queryFn: () => getHospitals(citySearch || undefined, bloodBankOnly, emergencyOnly),
  });

  const handleDial = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert("Dialer Error", "Direct dialing is not supported on this device.");
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-bloodzy-50/30">
      <StatusBar style="dark" />
      
      {/* Search Header */}
      <View className="bg-white border-b border-zinc-100 px-5 pt-4 pb-5 shadow-sm shadow-zinc-950/5">
        <View className="flex-row items-center space-x-2 mb-4">
          <View className="h-8 w-8 items-center justify-center rounded-xl bg-bloodzy-100">
            <Hospital size={18} color="#dc2626" />
          </View>
          <Text className="text-xl font-black text-zinc-900 ml-1.5">Hospital Directory</Text>
        </View>

        {/* Search Bar Input */}
        <View className="w-full flex-row items-center border border-zinc-200 bg-white rounded-2xl px-4 py-3.5 mb-3.5">
          <Search size={18} color="#a1a1aa" />
          <TextInput
            placeholder="Search by city (e.g. Lahore, Karachi)"
            placeholderTextColor="#a1a1aa"
            value={citySearch}
            onChangeText={(val) => setCitySearch(val)}
            className="flex-1 text-sm font-semibold text-zinc-900 ml-2"
          />
        </View>

        {/* Filter Quick-Selector Pills */}
        <View className="flex-row space-x-2">
          <TouchableOpacity
            onPress={() => setBloodBankOnly(!bloodBankOnly)}
            className={`py-2 px-4 rounded-full border ${
              bloodBankOnly ? "bg-zinc-950 border-zinc-950" : "bg-white border-zinc-200"
            }`}
          >
            <Text className={`text-xxs font-black uppercase tracking-wider ${bloodBankOnly ? "text-white" : "text-zinc-500"}`}>
              Blood Bank
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => setEmergencyOnly(!emergencyOnly)}
            className={`py-2 px-4 rounded-full border ${
              emergencyOnly ? "bg-zinc-950 border-zinc-950" : "bg-white border-zinc-200"
            }`}
          >
            <Text className={`text-xxs font-black uppercase tracking-wider ${emergencyOnly ? "text-white" : "text-zinc-500"}`}>
              24h Emergency
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Main Hospitals Stream */}
      {isLoading ? (
        <View className="flex-1 p-5">
          <Loading type="card" count={3} />
        </View>
      ) : error ? (
        <View className="flex-grow items-center justify-center p-6 bg-white">
          <Text className="text-rose-600 font-extrabold">Failed to load facilities. Please try again later.</Text>
        </View>
      ) : hospitals.length === 0 ? (
        <View className="flex-1 justify-center p-6">
          <EmptyState
            title="No Facilities Found"
            description="We couldn't find any blood banks or emergency hospitals matching your city parameters. Try entering a different city name."
          />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          className="flex-1"
        >
          <Text className="text-xs font-black uppercase text-zinc-400 mb-4 tracking-wider">
            Verified Centers & Blood Banks ({hospitals.length})
          </Text>

          {hospitals.map((hospital) => (
            <Card key={hospital.id} variant="elevated" className="mb-4 relative">
              <View className="flex-row justify-between items-start">
                
                {/* Visual Icon */}
                <View className="h-12 w-12 rounded-2xl bg-rose-50 border border-rose-100 items-center justify-center mr-4">
                  <Building2 size={22} color="#dc2626" />
                </View>

                {/* Facility Details */}
                <View className="flex-1">
                  
                  {/* Name with Verification Indicator */}
                  <View className="flex-row items-center flex-wrap">
                    <Text className="text-base font-black text-zinc-900 mr-1.5 leading-5 max-w-[85%]">
                      {hospital.name}
                    </Text>
                    {hospital.verified && (
                      <CheckCircle2 size={15} color="#3b82f6" fill="#3b82f6" />
                    )}
                  </View>

                  <View className="flex-row items-center space-x-1.5 mt-1.5">
                    <MapPin size={13} color="#71717a" />
                    <Text className="text-xs text-zinc-500 font-bold ml-0.5 leading-4">
                      {hospital.address}, {hospital.city}
                    </Text>
                  </View>

                  {/* Capabilities Badges */}
                  <View className="flex-row flex-wrap mt-3">
                    {hospital.blood_bank && (
                      <View className="bg-rose-50 border border-rose-100/50 rounded-full px-2 py-0.5 mr-1.5 mb-1.5 flex-row items-center">
                        <Heart size={10} color="#dc2626" fill="#dc2626" />
                        <Text className="text-[9px] font-black text-bloodzy-700 uppercase tracking-wider ml-1">
                          Blood Bank
                        </Text>
                      </View>
                    )}
                    {hospital.emergency_24h && (
                      <View className="bg-amber-50 border border-amber-100/50 rounded-full px-2 py-0.5 mr-1.5 mb-1.5 flex-row items-center">
                        <Award size={10} color="#b45309" fill="#b45309" />
                        <Text className="text-[9px] font-black text-amber-700 uppercase tracking-wider ml-1">
                          24H ER
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* Supported Blood Groups listing */}
                  {hospital.blood_types && (
                    <View className="mt-1 border-t border-zinc-100 pt-2 flex-row flex-wrap items-center">
                      <Text className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-wider mr-1.5">
                        Stocked Groups:
                      </Text>
                      {hospital.blood_types.split(",").map((type) => (
                        <View key={type} className="bg-zinc-100 rounded px-1.5 py-0.5 mr-1 mb-1">
                          <Text className="text-[9px] font-black text-zinc-700">{type.trim()}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>

                {/* Call Action dialer */}
                <TouchableOpacity
                  onPress={() => handleDial(hospital.phone)}
                  activeOpacity={0.8}
                  className="h-10 w-10 rounded-xl bg-emerald-500 items-center justify-center shadow-md shadow-emerald-500/10 ml-2"
                >
                  <Phone size={16} color="#ffffff" />
                </TouchableOpacity>

              </View>
            </Card>
          ))}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
