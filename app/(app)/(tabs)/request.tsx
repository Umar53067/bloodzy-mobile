import { zodResolver } from "@hookform/resolvers/zod";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Activity, AlertTriangle, Building, Heart, MessageSquare, Phone, User } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

import { createBloodRequest } from "../../../src/api/requests";
import Button from "../../../src/components/Button";
import Card from "../../../src/components/Card";
import Input from "../../../src/components/Input";
import { useAuth } from "../../../src/features/auth/authHooks";

const requestSchema = z.object({
  patientName: z.string().min(2, "Patient name must be at least 2 characters"),
  bloodGroup: z.string().min(1, "Please select blood group required"),
  units: z.coerce.number().min(1, "Must require at least 1 unit").max(10, "Cannot request more than 10 units at once"),
  hospital: z.string().min(3, "Please provide the hospital details"),
  city: z.string().min(2, "Please select the matching city"),
  urgency: z.enum(["critical", "urgent", "standard"]),
  description: z.string().optional(),
  contactPhone: z.string().min(10, "Phone number must be at least 10 digits"),
  contactEmail: z.string().email("Please enter a valid email").optional().or(z.literal("")),
});

type RequestSchema = z.infer<typeof requestSchema>;

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const PAK_CITIES = [
  "Karachi", "Lahore", "Islamabad", "Faisalabad", "Rawalpindi", 
  "Peshawar", "Multan", "Quetta", "Sialkot", "Gujranwala", "Hyderabad"
];

export default function RequestBloodScreen() {
  const { user, profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<RequestSchema>({
    resolver: zodResolver(requestSchema),
    defaultValues: {
      patientName: "",
      bloodGroup: "",
      units: 1,
      hospital: "",
      city: "",
      urgency: "urgent",
      description: "",
      contactPhone: "",
      contactEmail: "",
    },
  });

  const selectedBloodGroup = watch("bloodGroup");
  const selectedUrgency = watch("urgency");
  const selectedCity = watch("city");

  // Autofill donor profile details as fallback presets to save time!
  useEffect(() => {
    if (profile) {
      setValue("city", profile.city);
      setValue("contactPhone", profile.phone);
    }
  }, [profile]);

  const onSubmit = async (data: RequestSchema) => {
    try {
      setSubmitting(true);
      await createBloodRequest(
        {
          patientName: data.patientName,
          bloodGroup: data.bloodGroup,
          units: data.units,
          hospital: data.hospital,
          city: data.city,
          urgency: data.urgency,
          description: data.description,
          contactPhone: data.contactPhone,
          contactEmail: data.contactEmail || undefined,
        },
        user?.id
      );

      Alert.alert(
        "Broadcast Success!",
        `Your urgent request for ${data.bloodGroup} blood has been broadcasted to all matching nearby donors in ${data.city}.`,
        [
          {
            text: "View Donors",
            onPress: () => {
              reset();
              router.push("/(app)/(tabs)");
            },
          },
        ]
      );
    } catch (err: any) {
      Alert.alert("Request Failed", err.message || "Failed to broadcast request. Please check inputs.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-bloodzy-50/30">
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
          <View className="py-6 flex-1 justify-between">
            
            {/* Intro Header */}
            <View className="mb-6 flex-row items-center justify-between">
              <View>
                <Text className="text-2xl font-black text-zinc-900 tracking-tight">
                  Emergency Broadcast
                </Text>
                <Text className="text-zinc-500 mt-1 text-sm leading-5">
                  Takes less than 30 seconds to alert matching donors.
                </Text>
              </View>
              <View className="h-10 w-10 items-center justify-center rounded-2xl bg-bloodzy-100">
                <Activity size={20} color="#dc2626" />
              </View>
            </View>

            {/* Critical Alert Warning */}
            <Card variant="flat" className="bg-rose-50/50 border border-rose-100/50 mb-6">
              <View className="flex-row items-start space-x-3">
                <AlertTriangle size={18} color="#e11d48" className="mt-0.5" />
                <Text className="text-xs text-rose-800 leading-4.5 font-bold flex-1 ml-2">
                  Emergency broadcasts alert verified live donors in real-time. Please act in good faith and log accurate clinical request parameters.
                </Text>
              </View>
            </Card>

            {/* Form Area */}
            <View className="space-y-4 flex-1">
              
              <Controller
                control={control}
                name="patientName"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Patient Full Name"
                    placeholder="Muhammad Ali"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.patientName?.message}
                    icon={<User size={18} color="#a1a1aa" />}
                  />
                )}
              />

              {/* Blood Group Clickable Grid */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">
                  Required Blood Group
                </Text>
                <View className="flex-row flex-wrap justify-between">
                  {BLOOD_GROUPS.map((bg) => {
                    const isSelected = selectedBloodGroup === bg;
                    return (
                      <TouchableOpacity
                        key={bg}
                        onPress={() => setValue("bloodGroup", bg)}
                        className={`w-[22%] py-3 mb-2 rounded-2xl items-center border ${
                          isSelected 
                            ? "bg-bloodzy-600 border-bloodzy-600 shadow-md shadow-bloodzy-600/10" 
                            : "bg-white border-zinc-200"
                        }`}
                      >
                        <Text className={`font-black text-sm ${isSelected ? "text-white" : "text-zinc-800"}`}>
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

              {/* Units Selection Row */}
              <Controller
                control={control}
                name="units"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Blood Units Needed"
                    placeholder="e.g. 2"
                    value={value ? String(value) : ""}
                    onChangeText={(val) => onChange(val ? Number(val) : "")}
                    onBlur={onBlur}
                    error={errors.units?.message}
                    keyboardType="numeric"
                    icon={<Heart size={18} color="#a1a1aa" />}
                  />
                )}
              />

              {/* Hospital details */}
              <Controller
                control={control}
                name="hospital"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Hospital Name & Branch"
                    placeholder="Abbasi Shaheed Hospital, Nazimabad"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.hospital?.message}
                    icon={<Building size={18} color="#a1a1aa" />}
                  />
                )}
              />

              {/* City Row Picker */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">City</Text>
                <View className="flex-row flex-wrap justify-start">
                  {PAK_CITIES.map((c) => {
                    const isSelected = selectedCity === c;
                    return (
                      <TouchableOpacity
                        key={c}
                        onPress={() => setValue("city", c)}
                        className={`py-2 px-3.5 mr-2 mb-2 rounded-full border ${
                          isSelected 
                            ? "bg-zinc-950 border-zinc-950" 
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

              {/* Urgency Level Row Selector */}
              <View className="mb-4">
                <Text className="text-sm font-bold text-zinc-700 mb-2 ml-1">Urgency Level</Text>
                <View className="flex-row justify-between">
                  {(["critical", "urgent", "standard"] as const).map((urg) => {
                    const isSelected = selectedUrgency === urg;
                    let activeBg = "bg-zinc-900 border-zinc-900";
                    if (urg === "critical" && isSelected) activeBg = "bg-rose-600 border-rose-600 shadow-md shadow-rose-600/10";
                    if (urg === "urgent" && isSelected) activeBg = "bg-amber-600 border-amber-600 shadow-md shadow-amber-600/10";

                    return (
                      <TouchableOpacity
                        key={urg}
                        onPress={() => setValue("urgency", urg)}
                        className={`w-[31%] py-3.5 rounded-2xl items-center border ${
                          isSelected ? activeBg : "bg-white border-zinc-200"
                        }`}
                      >
                        <Text className={`font-black text-xxs uppercase tracking-wider ${isSelected ? "text-white" : "text-zinc-600"}`}>
                          {urg}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Contact Phone details */}
              <Controller
                control={control}
                name="contactPhone"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Contact Phone Number"
                    placeholder="03XXXXXXXXX"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.contactPhone?.message}
                    keyboardType="phone-pad"
                    icon={<Phone size={18} color="#a1a1aa" />}
                  />
                )}
              />

              {/* Additional optional description */}
              <Controller
                control={control}
                name="description"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Case Details (Optional)"
                    placeholder="Urgent open-heart surgery. Requesting matching blood group donors to contact immediately."
                    value={value || ""}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.description?.message}
                    icon={<MessageSquare size={18} color="#a1a1aa" />}
                  />
                )}
              />

            </View>

            {/* Broadcast Submission Button */}
            <View className="mt-8">
              <Button
                title="Broadcast Emergency Request"
                onPress={handleSubmit(onSubmit)}
                loading={submitting}
                variant="danger"
                className="w-full shadow-lg shadow-rose-600/20"
              />
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
