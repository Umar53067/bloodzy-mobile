import "react-native-url-polyfill/auto";

import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";

import { appConfig, env } from "../constants/configs";
import { createWebSafeStorage } from "../lib/storage";
import type { AppDatabase } from "../types/database";

const authStorage = {
  getItem: async (key: string) => {
    if (Platform.OS === "web") {
      return createWebSafeStorage().getItem(key);
    }

    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string) => {
    if (Platform.OS === "web") {
      return createWebSafeStorage().setItem(key, value);
    }

    return SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string) => {
    if (Platform.OS === "web") {
      return createWebSafeStorage().removeItem(key);
    }

    return SecureStore.deleteItemAsync(key);
  },
};

export const supabase = createClient<AppDatabase>(env.supabaseUrl, env.supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    storage: authStorage,
    storageKey: appConfig.storageKeys.authSession,
  },
});