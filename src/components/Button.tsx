import * as Haptics from "expo-haptics";
import React from "react";
import { ActivityIndicator, Text, TouchableOpacity, View } from "react-native";

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "outline";
  size?: "sm" | "md" | "lg";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  className?: string;
}

export default function Button({
  title,
  onPress,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon,
  className = "",
}: ButtonProps) {
  const handlePress = () => {
    if (loading || disabled) return;
    
    // Trigger premium haptic bump
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    onPress();
  };

  const getContainerStyles = () => {
    let base = "rounded-[22px] flex-row items-center justify-center border-2 ";
    
    // Variants
    if (variant === "primary") {
      base += "bg-bloodzy-600 border-bloodzy-600 ";
    } else if (variant === "secondary") {
      base += "bg-zinc-900 border-zinc-900 ";
    } else if (variant === "danger") {
      base += "bg-rose-600 border-rose-600 ";
    } else if (variant === "outline") {
      base += "bg-transparent border-zinc-300 ";
    }

    // Sizes
    if (size === "sm") {
      base += "py-2 px-4 rounded-xl";
    } else if (size === "md") {
      base += "py-3.5 px-6 rounded-[18px]";
    } else if (size === "lg") {
      base += "py-4 px-8 rounded-[22px]";
    }

    if (disabled || loading) {
      base += " opacity-50";
    }

    return base;
  };

  const getTextStyles = () => {
    let base = "font-extrabold text-center ";
    
    // Text colors
    if (variant === "outline") {
      base += "text-zinc-800 ";
    } else {
      base += "text-white ";
    }

    // Text sizes
    if (size === "sm") {
      base += "text-sm";
    } else if (size === "md") {
      base += "text-base";
    } else if (size === "lg") {
      base += "text-lg";
    }

    return base;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      disabled={disabled || loading}
      className={`${getContainerStyles()} ${className}`}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "outline" ? "#18181b" : "#ffffff"}
        />
      ) : (
        <View className="flex-row items-center justify-center space-x-2">
          {icon && <View className="mr-1">{icon}</View>}
          <Text className={getTextStyles()}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
