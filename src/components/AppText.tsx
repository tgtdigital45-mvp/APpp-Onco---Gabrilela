import React from "react";
import { Text, TextStyle, TextProps } from "react-native";
import { tokens } from "../theme/tokens";

interface AppTextProps extends TextProps {
  variant?: "title" | "subtitle" | "body" | "caption" | "label";
  color?: keyof typeof tokens.colors.text | string;
  weight?: "regular" | "medium" | "bold" | "semibold";
  align?: "left" | "center" | "right";
  size?: number;
}

export const AppText: React.FC<AppTextProps> = ({
  children,
  variant = "body",
  color = "primary",
  weight,
  align = "left",
  size,
  style,
  ...props
}) => {
  const getVariantStyle = (): TextStyle => {
    switch (variant) {
      case "title":
        return {
          fontSize: 24,
          fontWeight: weight || "bold",
          color: tokens.colors.text.primary,
        };
      case "subtitle":
        return {
          fontSize: 18,
          fontWeight: weight || "semibold",
          color: tokens.colors.text.primary,
        };
      case "label":
        return {
          fontSize: 12,
          fontWeight: weight || "bold",
          letterSpacing: 0.5,
          color: tokens.colors.text.secondary,
          textTransform: "uppercase",
        };
      case "caption":
        return {
          fontSize: 12,
          color: tokens.colors.text.secondary,
        };
      case "body":
      default:
        return {
          fontSize: 14,
          color: tokens.colors.text.primary,
        };
    }
  };

  const textColor = tokens.colors.text[color as keyof typeof tokens.colors.text] || color;

  return (
    <Text
      style={[
        getVariantStyle(),
        { textAlign: align },
        weight ? { fontWeight: weight } : null,
        size ? { fontSize: size } : null,
        { color: textColor },
        style,
      ]}
      {...props}
    >
      {children}
    </Text>
  );
};
