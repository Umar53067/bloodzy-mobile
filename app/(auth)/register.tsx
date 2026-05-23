import { zodResolver } from "@hookform/resolvers/zod";
import * as Location from "expo-location";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart, Mail, MapPin, Phone, ShieldCheck, User } from "lucide-react-native";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

import Button from "../../src/components/Button";
import Input from "../../src/components/Input";
import { useAuthActions } from "../../src/features/auth/authHooks";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phone: z.string().min(10, "Phone number must be at least 10 digits"),
  age: z.coerce.number().min(18, "Must be at least 18 years old").max(65, "Must be under 65 years old"),
  gender: z.enum(["Male", "Female", "Other"]),
  bloodGroup: z.string().min(1, "Please select blood group"),
  city: z.string().min(2, "Please select your city"),
});

type RegisterSchema = z.infer<typeof registerSchema>;

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const PAK_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Faisalabad", "Rawalpindi", 
  "Peshawar", "Multan", "Quetta", "Sialkot", "Gujranwala", "Hyderabad"
];

export default function RegisterScreen() {
  const { signUp } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);
  const [fetchingLocation, setFetchingLocation] = useState(false);
  const [coordinates, setCoordinates] = useState<{ latitude: number; longitude: number } | null>(null);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<RegisterSchema>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phone: "",
      age: 0,
      gender: "Male",
      bloodGroup: "",
      city: "",
    },
  });

  const selectedBloodGroup = watch("bloodGroup");
  const selectedGender = watch("gender");
  const selectedCity = watch("city");

  const requestLocation = async () => {
    try {
      setFetchingLocation(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission Denied", "GPS access is required to grab exact coordinates. You can still type your city manually.");
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });

      setCoordinates({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      // Try geocoding to prefill city if possible
      const geocode = await Location.reverseGeocodeAsync({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      });

      if (geocode && geocode.length > 0 && geocode[0].city) {
        setValue("city", geocode[0].city);
      }

      Alert.alert("Location Found", `Successfully linked GPS coordinates to your profile!`);
    } catch (err: any) {
      Alert.alert("Location Error", "Could not fetch GPS coordinates. Please select your city manually.");
    } finally {
      setFetchingLocation(false);
    }
  };

  const onSubmit = async (data: RegisterSchema) => {
    try {
      setSubmitting(true);
      await signUp(data.email, data.password, {
        name: data.name,
        phone: data.phone,
        bloodGroup: data.bloodGroup,
        age: Number(data.age),
        gender: data.gender,
        city: data.city,
        latitude: coordinates?.latitude,
        longitude: coordinates?.longitude,
      });

      Alert.alert("Success", "Account created successfully! Welcome to Bloodzy emergency network.", [
        { text: "OK", onPress: () => router.replace("/(app)/(tabs)") }
      ]);
    } catch (err: any) {
      Alert.alert("Registration Failed", err.message || "An error occurred. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          className="px-6"
        >
          <View className="py-8 justify-between flex-1">
            
            {/* Top Bar Navigation */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="mb-6"
            >
              <Text className="text-sm font-bold text-zinc-500">← Back</Text>
            </TouchableOpacity>

            {/* Intro */}
            <View className="mb-6">
              <Text className="text-3xl font-black text-zinc-900 tracking-tight">
                Be a Lifesaver
              </Text>
              <Text className="text-zinc-500 mt-1.5 text-base leading-6">
                Register as a donor in Pakistan's fastest real-time blood delivery network.
              </Text>
            </View>

            {/* Form Fields */}
            <View className="space-y-2 mb-8">
              
              {/* Account Credentials */}
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-400 mb-2">Account Info</Text>

              <Controller
                control={control}
                name="name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Full Name"
                    placeholder="Muhammad Ali"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.name?.message}
                    icon={<User size={20} color="#a1a1aa" />}
                  />
                )}
              />

              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email Address"
                    placeholder="name@example.com"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.email?.message}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    icon={<Mail size={20} color="#a1a1aa" />}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Create a strong password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    secureTextEntry
                    autoCapitalize="none"
                    icon={<ShieldCheck size={20} color="#a1a1aa" />}
                  />
                )}
              />

              {/* Medical / Contact Info */}
              <Text className="text-xs font-black uppercase tracking-wider text-zinc-400 mt-6 mb-2">Donor Profile</Text>

              <Controller
                control={control}
                name="phone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="WhatsApp / Phone Number"
                    placeholder="03XXXXXXXXX"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.phone?.message}
                    keyboardType="phone-pad"
                    icon={<Phone size={20} color="#a1a1aa" />}
                  />
                )}
              />

              <Controller
                control={control}
                name="age"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Age"
                    placeholder="e.g. 25"
                    value={value ? String(value) : ""}
                    onChangeText={(val) => onChange(val ? Number(val) : "")}
                    onBlur={onBlur}
                    error={errors.age?.message}
                    keyboardType="numeric"
                    icon={<User size={20} color="#a1a1aa" />}
                  />
                )}
              />

              {/* Blood Group Select Grid */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">Blood Group</Text>
                <View className="flex-row flex-wrap justify-between">
                  {BLOOD_GROUPS.map((bg) => {
                    const isSelected = selectedBloodGroup === bg;
                    return (
                      <TouchableOpacity
                        key={bg}
                        onPress={() => setValue("bloodGroup", bg)}
                        className={`w-[22%] py-3 mb-2 rounded-2xl items-center border ${
                          isSelected 
                            ? "bg-bloodzy-600 border-bloodzy-600 shadow-md shadow-bloodzy-600/20" 
                            : "bg-white border-zinc-200"
                        }`}
                      >
                        <Text className={`font-black text-base ${isSelected ? "text-white" : "text-zinc-800"}`}>
                          {bg}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                {errors.bloodGroup && (
                  <Text className="text-xs font-semibold text-rose-600 mt-1 ml-2">
                    {errors.bloodGroup.message}
                  </Text>
                )}
              </View>

              {/* Gender Selector */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">Gender</Text>
                <View className="flex-row justify-between">
                  {["Male", "Female", "Other"].map((g) => {
                    const isSelected = selectedGender === g;
                    return (
                      <TouchableOpacity
                        key={g}
                        onPress={() => setValue("gender", g as any)}
                        className={`w-[31%] py-3.5 rounded-2xl items-center border ${
                          isSelected 
                            ? "bg-zinc-900 border-zinc-900 shadow-sm" 
                            : "bg-white border-zinc-200"
                        }`}
                      >
                        <Text className={`font-bold text-sm ${isSelected ? "text-white" : "text-zinc-800"}`}>
                          {g}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* City Selection Grid */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">City in Pakistan</Text>
                <View className="flex-row flex-wrap justify-start">
                  {PAK_CITIES.map((c) => {
                    const isSelected = selectedCity === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setValue("city", c)}
                        className={`py-2 px-3.5 mr-2 mb-2 rounded-full border ${
                          isSelected 
                            ? "bg-zinc-900 border-zinc-900" 
                            : "bg-white border-zinc-200"
                        }`}
                      >
                        <Text className={`font-bold text-xs ${isSelected ? "text-white" : "text-zinc-800"}`}>
                          {c}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
                <Controller
                  control={control}
                  name="city"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <Input
                      placeholder="Or enter city manually"
                      value={value}
                      onChangeText={onChange}
                      onBlur={onBlur}
                      error={errors.city?.message}
                      className="mt-1"
                    />
                  )}
                />
              </View>

              {/* Native GPS Integration */}
              <View className="mb-4 rounded-3xl border border-zinc-150 bg-zinc-50 p-4.5">
                <View className="flex-row justify-between items-center">
                  <View className="flex-1 mr-2">
                    <Text className="text-sm font-bold text-zinc-900">Pin Accurate GPS Location</Text>
                    <Text className="text-xs text-zinc-500 mt-0.5 leading-4">
                      Speeds matching by allowing seekers to find your distance via coordinates.
                    </Text>
                  </View>
                  <TouchableOpacity
                    onPress={requestLocation}
                    disabled={fetchingLocation}
                    className={`h-11 w-11 items-center justify-center rounded-2xl ${
                      coordinates ? "bg-green-100" : "bg-bloodzy-100"
                    }`}
                  >
                    <MapPin size={22} color={coordinates ? "#15803d" : "#dc2626"} />
                  </TouchableOpacity>
                </View>
                {coordinates && (
                  <Text className="text-xs font-semibold text-green-700 mt-2 ml-1">
                    ✓ Connected: Lat {coordinates.latitude.toFixed(4)}, Lng {coordinates.longitude.toFixed(4)}
                  </Text>
                )}
              </View>

            </View>

            {/* Submit Trigger */}
            <View className="mt-6">
              <Button
                title="Create Account"
                onPress={handleSubmit(onSubmit)}
                loading={submitting}
                className="w-full mb-4"
              />

              <View className="flex-row justify-center space-x-1.5 py-2">
                <Text className="text-sm text-zinc-500">Already registered?</Text>
                <TouchableOpacity onPress={() => router.push("/(auth)/login")}>
                  <Text className="text-sm font-bold text-bloodzy-600">Sign In</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
