import { zodResolver } from "@hookform/resolvers/zod";
import { Link, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Heart, Lock, Mail } from "lucide-react-native";
import React, { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Alert, KeyboardAvoidingView, Platform, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { z } from "zod";

import Button from "../../src/components/Button";
import Input from "../../src/components/Input";
import { useAuthActions } from "../../src/features/auth/authHooks";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoginSchema = z.infer<typeof loginSchema>;

export default function LoginScreen() {
  const { logIn } = useAuthActions();
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginSchema>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginSchema) => {
    try {
      setSubmitting(true);
      await logIn(data.email, data.password);
      router.replace("/(app)/(tabs)");
    } catch (err: any) {
      Alert.alert("Login Failed", err.message || "Invalid credentials. Please try again.");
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
          className="px-6 justify-center"
        >
          <View className="py-10 justify-between flex-1">
            
            {/* Top Bar Navigation */}
            <TouchableOpacity
              onPress={() => router.back()}
              className="mb-8"
            >
              <Text className="text-sm font-bold text-zinc-500">← Back</Text>
            </TouchableOpacity>

            {/* Intro */}
            <View className="mb-8">
              <View className="h-12 w-12 items-center justify-center rounded-2xl bg-bloodzy-600 mb-4 shadow-md shadow-bloodzy-600/25">
                <Heart color="#ffffff" size={24} fill="#ffffff" />
              </View>
              <Text className="text-3xl font-black text-zinc-900 tracking-tight">
                Welcome back
              </Text>
              <Text className="text-zinc-500 mt-2 text-base leading-6">
                Sign in to manage your availability, receive emergency alerts, and view your badges.
              </Text>
            </View>

            {/* Form Fields */}
            <View className="flex-1 justify-center mb-8">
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
                    placeholder="••••••••"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={errors.password?.message}
                    secureTextEntry
                    autoCapitalize="none"
                    icon={<Lock size={20} color="#a1a1aa" />}
                  />
                )}
              />

              <TouchableOpacity
                onPress={() => Alert.alert("Password Reset", "Please check your web dashboard or email Supabase admin to reset your credentials.")}
                className="self-end mt-1"
              >
                <Text className="text-sm font-bold text-bloodzy-600">
                  Forgot Password?
                </Text>
              </TouchableOpacity>
            </View>

            {/* Action Buttons */}
            <View className="mt-auto">
              <Button
                title="Sign In"
                onPress={handleSubmit(onSubmit)}
                loading={submitting}
                className="w-full mb-4"
              />

              <View className="flex-row justify-center space-x-1.5 py-2">
                <Text className="text-sm text-zinc-500">Don't have an account?</Text>
                <TouchableOpacity onPress={() => router.push("/(auth)/register")}>
                  <Text className="text-sm font-bold text-bloodzy-600">Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
