import React from "react";
import { TouchableOpacity, ActivityIndicator, ViewStyle, TextStyle, View } from "react-native";
import Animated, { 
  useAnimatedStyle, 
  useSharedValue, 
  withSpring, 
  interpolate 
} from "react-native-reanimated";
import { tokens } from "../theme/tokens";
import { AppText } from "./AppText";

interface AppButtonProps {
  onPress: () => void;
  title: string;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  loading?: boolean;
  disabled?: boolean;
  icon?: React.ReactNode;
  iconLeft?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  size?: "sm" | "md" | "lg";
}

const AnimatedPressable = Animated.createAnimatedComponent(TouchableOpacity);

export const AppButton: React.FC<AppButtonProps> = ({
  onPress,
  title,
  variant = "primary",
  loading = false,
  disabled = false,
  icon,
  iconLeft = false,
  style,
  textStyle,
  size = "md",
}) => {
  const scale = useSharedValue(1);

  const getVariantStyles = () => {
    switch (variant) {
      case "secondary":
        return {
          bg: tokens.colors.secondaryLight,
          text: tokens.colors.secondary,
          border: "transparent",
        };
      case "outline":
        return {
          bg: "transparent",
          text: tokens.colors.secondary,
          border: tokens.colors.secondary,
        };
      case "ghost":
        return {
          bg: "transparent",
          text: tokens.colors.text.secondary,
          border: "transparent",
        };
      case "danger":
        return {
          bg: tokens.colors.status.error + "20",
          text: tokens.colors.status.error,
          border: "transparent",
        };
      case "primary":
      default:
        return {
          bg: tokens.colors.primary,
          text: tokens.colors.text.white,
          border: "transparent",
        };
    }
  };

  const getSizeStyles = () => {
    switch (size) {
      case "sm":
        return { padding: 8, fontSize: 12, height: 36 };
      case "lg":
        return { padding: 18, fontSize: 16, height: 56 };
      case "md":
      default:
        return { padding: 14, fontSize: 14, height: 48 };
    }
  };

  const vStyles = getVariantStyles();
  const sStyles = getSizeStyles();

  const onPressIn = () => {
    scale.value = withSpring(0.96);
  };

  const onPressOut = () => {
    scale.value = withSpring(1);
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      activeOpacity={0.8}
      onPressIn={onPressIn}
      onPressOut={onPressOut}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        {
          backgroundColor: vStyles.bg,
          borderRadius: tokens.radius.md,
          borderWidth: variant === "outline" ? 1 : 0,
          borderColor: vStyles.border,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          height: sStyles.height,
          paddingHorizontal: tokens.spacing.md,
          opacity: disabled ? 0.6 : 1,
        },
        animatedStyle,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={vStyles.text} size="small" />
      ) : (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {icon && iconLeft && <View style={{ marginRight: tokens.spacing.sm }}>{icon}</View>}
          <AppText
            variant="body"
            weight="bold"
            align="center"
            style={[
              { color: vStyles.text, fontSize: sStyles.fontSize },
              textStyle
            ]}
          >
            {title}
          </AppText>
          {icon && !iconLeft && <View style={{ marginLeft: tokens.spacing.sm }}>{icon}</View>}
        </View>
      )}
    </AnimatedPressable>
  );
};
