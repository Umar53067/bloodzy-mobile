import React from "react";
import { ActivityIndicator, View } from "react-native";

interface SkeletonProps {
  className?: string;
}

export function SkeletonCard({ className = "" }: SkeletonProps) {
  return (
    <View className={`w-full rounded-[24px] bg-white p-5 border border-zinc-200/80 animate-pulse ${className}`}>
      <View className="flex-row items-center space-x-3.5 mb-4">
        <View className="h-12 w-12 rounded-2xl bg-zinc-200" />
        <View className="flex-1 space-y-2">
          <View className="h-4 w-1/2 rounded bg-zinc-200" />
          <View className="h-3 w-1/3 rounded bg-zinc-200" />
        </View>
      </View>
      <View className="space-y-2.5">
        <View className="h-3.5 w-full rounded bg-zinc-150" />
        <View className="h-3.5 w-5/6 rounded bg-zinc-150" />
      </View>
    </View>
  );
}

export function LoadingSpinner({ color = "#dc2626", size = "large" }: { color?: string; size?: "small" | "large" }) {
  return (
    <View className="flex-1 items-center justify-center py-10">
      <ActivityIndicator size={size} color={color} />
    </View>
  );
}

export default function Loading({ type = "card", count = 3 }: { type?: "card" | "spinner"; count?: number }) {
  if (type === "spinner") {
    return <LoadingSpinner />;
  }

  return (
    <View className="space-y-4 w-full">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index} />
      ))}
    </View>
  );
}
