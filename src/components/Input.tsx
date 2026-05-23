import React from "react";
import { Text, TextInput, View } from "react-native";

interface InputProps {
  label?: string;
  placeholder?: string;
  value: string;
  onChangeText: (text: string) => void;
  onBlur?: () => void;
  secureTextEntry?: boolean;
  error?: string;
  icon?: React.ReactNode;
  keyboardType?: "default" | "email-address" | "numeric" | "phone-pad";
  autoCapitalize?: "none" | "sentences" | "words" | "characters";
  className?: string;
}

export default function Input({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  secureTextEntry = false,
  error,
  icon,
  keyboardType = "default",
  autoCapitalize = "sentences",
  className = "",
}: InputProps) {
  return (
    <View className={`w-full mb-4.5 ${className}`}>
      {label && (
        <Text className="text-sm font-bold text-zinc-700 mb-1.5 ml-1">
          {label}
        </Text>
      )}
      
      <View
        className={`w-full flex-row items-center border bg-white rounded-[18px] px-4.5 py-3.5 ${
          error ? "border-rose-500 bg-rose-50/10" : "border-zinc-200 focus:border-bloodzy-500"
        }`}
      >
        {icon && <View className="mr-3">{icon}</View>}
        
        <TextInput
          placeholder={placeholder}
          placeholderTextColor="#a1a1aa"
          value={value}
          onChangeText={onChangeText}
          onBlur={onBlur}
          secureTextEntry={secureTextEntry}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          className="flex-1 text-base text-zinc-900"
          style={{ paddingVertical: 0 }}
        />
      </View>
      
      {error && (
        <Text className="text-xs font-semibold text-rose-600 mt-1 ml-2">
          {error}
        </Text>
      )}
    </View>
  );
}
