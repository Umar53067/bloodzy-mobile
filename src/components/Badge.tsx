import { Lock } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";

export interface BadgeData {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
}

interface BadgeProps {
  badge: BadgeData;
  unlocked: boolean;
  className?: string;
}

export default function Badge({
  badge,
  unlocked,
  className = "",
}: BadgeProps) {
  return (
    <View
      className={`rounded-2xl p-4.5 items-center justify-center border-2 border-dashed relative ${
        unlocked
          ? "bg-bloodzy-50/20 border-bloodzy-200"
          : "bg-zinc-50 border-zinc-200 opacity-60"
      } ${className}`}
    >
      <View className="mb-2">
        <Text className={`text-4xl ${unlocked ? "" : "filter grayscale"}`}>
          {badge.icon}
        </Text>
      </View>
      
      {!unlocked && (
        <View className="absolute top-2 right-2 bg-zinc-200 rounded-full p-1">
          <Lock size={12} color="#71717a" />
        </View>
      )}

      <Text className="font-extrabold text-sm text-zinc-800 text-center">
        {badge.name}
      </Text>
      
      <Text className="text-xxs text-zinc-400 text-center mt-0.5 leading-3">
        {badge.description}
      </Text>

      {unlocked && (
        <View className="mt-2 px-2 py-0.5 bg-emerald-100 rounded-full">
          <Text className="text-[10px] font-black text-emerald-800 tracking-wider uppercase">
            Earned
          </Text>
        </View>
      )}
    </View>
  );
}
