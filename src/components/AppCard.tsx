import React from "react";
import { View, ViewStyle, StyleSheet, Platform } from "react-native";
import { BlurView } from "expo-blur";
import { tokens } from "../theme/tokens";

interface AppCardProps {
  children: React.ReactNode;
  style?: ViewStyle;
  variant?: "elevated" | "outline" | "flat";
  glass?: boolean;
  padding?: keyof typeof tokens.spacing | number;
}

export const AppCard: React.FC<AppCardProps> = ({
  children,
  style,
  variant = "elevated",
  glass = false,
  padding = "md",
}) => {
  const pSize = typeof padding === "number" ? padding : tokens.spacing[padding];

  const getVariantStyle = () => {
    switch (variant) {
      case "outline":
        return {
          borderWidth: 1,
          borderColor: tokens.colors.border,
          backgroundColor: tokens.colors.background,
        };
      case "flat":
        return {
          backgroundColor: tokens.colors.surface,
        };
      case "elevated":
      default:
        return {
          ...tokens.shadows.md,
          backgroundColor: tokens.colors.background,
        };
    }
  };

  const Content = (
    <View
      style={[
        styles.base,
        getVariantStyle(),
        { padding: pSize },
        style,
      ]}
    >
      {children}
    </View>
  );

  if (glass && Platform.OS !== 'web') {
    return (
      <View style={[styles.glassWrapper, style]}>
        <BlurView 
          intensity={Platform.OS === 'ios' ? 30 : 50} 
          tint="light" 
          style={StyleSheet.absoluteFill} 
        />
        <View style={[styles.base, { padding: pSize, backgroundColor: "rgba(255,255,255,0.4)" }]}>
          {children}
        </View>
      </View>
    );
  }

  return Content;
};

const styles = StyleSheet.create({
  base: {
    borderRadius: tokens.radius.lg,
    overflow: "hidden",
  },
  glassWrapper: {
    borderRadius: tokens.radius.lg,
    overflow: "hidden",
  },
});
