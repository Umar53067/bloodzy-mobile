import * as Location from "expo-location";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart, List, Map, MapPin, Phone, RefreshCw, Sliders } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Linking, ScrollView, Slider, Text, TouchableOpacity, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

import { DonorWithDistance, searchDonors } from "../../../src/api/donors";
import Card from "../../../src/components/Card";
import EmptyState from "../../../src/components/EmptyState";
import Loading from "../../../src/components/Loading";
import { useAuth } from "../../../src/features/auth/authHooks";
import { parseGeoJSONLocation } from "../../../src/utils/distance";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function FindDonorsScreen() {
  const { profile } = useAuth();
  
  // Search parameters
  const [selectedBloodGroup, setSelectedBloodGroup] = useState<string | null>(null);
  const [radius, setRadius] = useState<number>(20); // default 20km
  const [city, setCity] = useState<string>("");
  
  // Geolocation states
  const [seekerCoords, setSeekerCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [locationPermission, setLocationPermission] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  
  // UI views & loading states
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [donors, setDonors] = useState<DonorWithDistance[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Sync city filter with logged-in user profile city as a helpful preset
  useEffect(() => {
    if (profile?.city) {
      setCity(profile.city);
    }
  }, [profile]);

  // Request GPS coordinates on mount
  useEffect(() => {
    grabSeekerLocation();
  }, []);

  // Rerun search whenever criteria or coordinates change
  useEffect(() => {
    triggerSearch();
  }, [selectedBloodGroup, radius, city, seekerCoords]);

  const grabSeekerLocation = async () => {
    try {
      setLocating(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        setLocationPermission(true);
        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setSeekerCoords({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      } else {
        setLocationPermission(false);
      }
    } catch (err) {
      console.warn("Could not retrieve seeker GPS location:", err);
    } finally {
      setLocating(false);
    }
  };

  const triggerSearch = async () => {
    try {
      setLoading(true);
      const results = await searchDonors({
        bloodGroup: selectedBloodGroup,
        city: city || null,
        latitude: seekerCoords?.latitude,
        longitude: seekerCoords?.longitude,
        radiusKm: radius,
      });
      setDonors(results);
    } catch (err: any) {
      console.error("Error searching donors:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleDial = (phoneNumber: string) => {
    Linking.openURL(`tel:${phoneNumber}`).catch(() => {
      Alert.alert("Dialer Error", "Direct calling is not supported on this device.");
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-bloodzy-50/30">
      <StatusBar style="dark" />
      
      {/* Search Filter Header */}
      <View className="bg-white border-b border-zinc-100 px-5 pt-4 pb-5 shadow-sm shadow-zinc-950/5">
        <View className="flex-row justify-between items-center mb-4">
          <View className="flex-row items-center space-x-2">
            <View className="h-8 w-8 items-center justify-center rounded-xl bg-bloodzy-100">
              <Heart size={18} color="#dc2626" fill="#dc2626" />
            </View>
            <Text className="text-xl font-black text-zinc-900 ml-1.5">Find Donors</Text>
          </View>
          
          {/* View Mode Toggle */}
          <TouchableOpacity
            onPress={() => setViewMode(viewMode === "list" ? "map" : "list")}
            className="h-10 px-4 rounded-full border border-zinc-200 flex-row items-center justify-center bg-white space-x-1.5"
          >
            {viewMode === "list" ? (
              <>
                <Map size={16} color="#71717a" />
                <Text className="text-xs font-bold text-zinc-600 ml-1">Map View</Text>
              </>
            ) : (
              <>
                <List size={16} color="#71717a" />
                <Text className="text-xs font-bold text-zinc-600 ml-1">List View</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* Blood Group Clickable Grid */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          className="flex-row mb-4"
        >
          <TouchableOpacity
            onPress={() => setSelectedBloodGroup(null)}
            className={`py-2 px-5 mr-2 rounded-full border ${
              selectedBloodGroup === null
                ? "bg-bloodzy-600 border-bloodzy-600 shadow-md shadow-bloodzy-600/10"
                : "bg-white border-zinc-200"
            }`}
          >
            <Text className={`font-black text-sm ${selectedBloodGroup === null ? "text-white" : "text-zinc-600"}`}>
              ALL
            </Text>
          </TouchableOpacity>
          
          {BLOOD_GROUPS.map((bg) => {
            const isSelected = selectedBloodGroup === bg;
            return (
              <TouchableOpacity
                key={bg}
                onPress={() => setSelectedBloodGroup(bg)}
                className={`py-2 px-5 mr-2 rounded-full border ${
                  isSelected
                    ? "bg-bloodzy-600 border-bloodzy-600 shadow-md shadow-bloodzy-600/10"
                    : "bg-white border-zinc-200"
                }`}
              >
                <Text className={`font-black text-sm ${isSelected ? "text-white" : "text-zinc-600"}`}>
                  {bg}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Proximity Distance Slider (Rendered if coords found) */}
        {seekerCoords && (
          <View className="mb-2">
            <View className="flex-row justify-between items-center mb-1">
              <View className="flex-row items-center space-x-1">
                <Sliders size={14} color="#71717a" />
                <Text className="text-xs font-bold text-zinc-500 ml-1">Search Radius</Text>
              </View>
              <Text className="text-xs font-black text-bloodzy-600">{radius} km</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="text-xxs text-zinc-400 font-bold mr-2">5km</Text>
              <View className="flex-1">
                {/* Standard cross-platform native visual slider wrapper */}
                <Slider
                  minimumValue={5}
                  maximumValue={100}
                  step={5}
                  value={radius}
                  onValueChange={(val) => setRadius(val)}
                  minimumTrackTintColor="#dc2626"
                  maximumTrackTintColor="#e4e4e7"
                  thumbTintColor="#dc2626"
                />
              </View>
              <Text className="text-xxs text-zinc-400 font-bold ml-2">100km</Text>
            </View>
          </View>
        )}

        {/* Manual GPS Status / City Indicator */}
        <View className="flex-row justify-between items-center mt-2 pt-2 border-t border-zinc-100">
          <View className="flex-row items-center space-x-1.5">
            <MapPin size={14} color={locationPermission ? "#16a34a" : "#e11d48"} />
            <Text className={`text-xxs font-bold uppercase tracking-wider ${locationPermission ? "text-green-600" : "text-rose-600"}`}>
              {locationPermission ? "GPS Proximity Enabled" : "GPS Disabled (Showing City)"}
            </Text>
          </View>
          
          <TouchableOpacity
            onPress={grabSeekerLocation}
            disabled={locating}
            className="flex-row items-center space-x-1"
          >
            {locating ? (
              <ActivityIndicator size="small" color="#dc2626" />
            ) : (
              <>
                <RefreshCw size={12} color="#dc2626" />
                <Text className="text-xxs font-bold text-bloodzy-600 uppercase ml-0.5">Recenter</Text>
              </>
            )}
          </TouchableOpacity>
        </View>

      </View>

      {/* Main Stream Area */}
      {loading ? (
        <View className="flex-1 p-5">
          <Loading type="card" count={3} />
        </View>
      ) : donors.length === 0 ? (
        <View className="flex-1 justify-center p-6">
          <EmptyState
            title="No Matching Donors"
            description="We couldn't find any eligible donors within the specified proximity. Try widening your search radius or selecting a different blood group."
            actionTitle="Widen Radius (50km)"
            onActionPress={() => setRadius(50)}
          />
        </View>
      ) : viewMode === "list" ? (
        /* List Layout Stream */
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          className="flex-1"
        >
          <Text className="text-xs font-black uppercase text-zinc-400 mb-4 tracking-wider">
            Verified Nearby Donors ({donors.length})
          </Text>

          {donors.map((donor) => (
            <TouchableOpacity
              key={donor.id}
              activeOpacity={0.9}
              onPress={() => router.push(`/(app)/donor/${donor.id}`)}
              className="mb-4"
            >
              <Card variant="elevated" className="relative">
                <View className="flex-row justify-between items-start">
                  
                  {/* Blood Group Prominent Circle */}
                  <View className="h-13 w-13 rounded-full bg-rose-50 border border-rose-100 items-center justify-center mr-4">
                    <Text className="text-xl font-black text-bloodzy-600">
                      {donor.blood_group}
                    </Text>
                  </View>

                  {/* Donor Info */}
                  <View className="flex-1 justify-center">
                    <Text className="text-lg font-black text-zinc-900">
                      {donor.name || "Anonymous Donor"}
                    </Text>
                    
                    <View className="flex-row items-center space-x-1.5 mt-1">
                      <MapPin size={13} color="#a1a1aa" />
                      <Text className="text-xs text-zinc-500 font-semibold ml-0.5">
                        {donor.distance_km !== undefined ? `${donor.distance_km} km away` : donor.city}
                      </Text>
                    </View>

                    {/* Stats Summary */}
                    <View className="flex-row space-x-3 mt-3">
                      <View className="bg-zinc-50 border border-zinc-100 rounded-full px-2.5 py-0.5">
                        <Text className="text-[10px] font-bold text-zinc-500">
                          Age: {donor.age}
                        </Text>
                      </View>
                      <View className="bg-zinc-50 border border-zinc-100 rounded-full px-2.5 py-0.5">
                        <Text className="text-[10px] font-bold text-zinc-500">
                          {donor.gender}
                        </Text>
                      </View>
                    </View>
                  </View>

                  {/* Dial Call Button */}
                  <TouchableOpacity
                    onPress={() => handleDial(donor.phone)}
                    activeOpacity={0.8}
                    className="h-12 w-12 rounded-2xl bg-emerald-500 items-center justify-center shadow-lg shadow-emerald-500/20"
                  >
                    <Phone size={20} color="#ffffff" />
                  </TouchableOpacity>

                </View>
              </Card>
            </TouchableOpacity>
          ))}
        </ScrollView>
      ) : (
        /* Native Hardware-Accelerated Maps View */
        <View className="flex-1">
          <MapView
            className="flex-1 w-full h-full"
            initialRegion={{
              latitude: seekerCoords?.latitude || 30.3753, // default center of Pakistan
              longitude: seekerCoords?.longitude || 69.3451,
              latitudeDelta: 0.0922,
              longitudeDelta: 0.0421,
            }}
          >
            {/* Seeker Self GPS Marker */}
            {seekerCoords && (
              <Marker
                coordinate={{
                  latitude: seekerCoords.latitude,
                  longitude: seekerCoords.longitude,
                }}
                title="Your Location"
                description="We are searching donors around you."
                pinColor="#3b82f6"
              />
            )}

            {/* Donors Markers */}
            {donors.map((donor) => {
              const coords = parseGeoJSONLocation(donor.location);
              if (!coords) return null;
              
              return (
                <Marker
                  key={donor.id}
                  coordinate={{
                    latitude: coords.latitude,
                    longitude: coords.longitude,
                  }}
                  title={donor.name || "Bloodzy Donor"}
                  description={`Blood Group: ${donor.blood_group} | Click details to dial`}
                  pinColor="#dc2626"
                  onCalloutPress={() => router.push(`/(app)/donor/${donor.id}`)}
                />
              );
            })}
          </MapView>
        </View>
      )}
    </SafeAreaView>
  );
}
