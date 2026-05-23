import { Inbox } from "lucide-react-native";
import React from "react";
import { Text, View } from "react-native";
import Button from "./Button";

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionTitle?: string;
  onActionPress?: () => void;
  className?: string;
}

export default function EmptyState({
  title,
  description,
  icon,
  actionTitle,
  onActionPress,
  className = "",
}: EmptyStateProps) {
  return (
    <View className={`flex-grow items-center justify-center p-8 text-center bg-white rounded-[28px] border border-dashed border-zinc-200 ${className}`}>
      <View className="mb-4 h-16 w-16 items-center justify-center rounded-3xl bg-zinc-50 border border-zinc-100">
        {icon || <Inbox size={32} color="#a1a1aa" />}
      </View>
      
      <Text className="text-xl font-extrabold text-zinc-900 text-center px-4">
        {title}
      </Text>
      
      <Text className="text-sm text-zinc-500 text-center mt-2 px-6 leading-5">
        {description}
      </Text>

      {actionTitle && onActionPress && (
        <Button
          title={actionTitle}
          onPress={onActionPress}
          variant="secondary"
          size="sm"
          className="mt-6"
        />
      )}
    </View>
  );
}
