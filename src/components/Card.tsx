import React from "react";
import { View } from "react-native";

interface CardProps {
  children: React.ReactNode;
  variant?: "flat" | "bordered" | "elevated";
  className?: string;
}

export default function Card({
  children,
  variant = "bordered",
  className = "",
}: CardProps) {
  const getStyles = () => {
    let base = "rounded-[24px] bg-white p-5 ";

    if (variant === "bordered") {
      base += "border border-zinc-200/80 ";
    } else if (variant === "elevated") {
      base += "border border-zinc-100 shadow-sm shadow-zinc-950/5 ";
    } else if (variant === "flat") {
      base += "bg-zinc-50 ";
    }

    return base;
  };

  return <View className={`${getStyles()} ${className}`}>{children}</View>;
}
