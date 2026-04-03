import React from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { Plus } from "lucide-react-native";

interface FABButtonProps {
  onPress: () => void;
}

export function FABButton({ onPress }: FABButtonProps) {
  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={onPress}
        className="bg-[#f43f5e] w-16 h-16 rounded-full items-center justify-center shadow-xl border-4 border-white"
      >
        <Plus size={32} color="white" strokeWidth={3} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    top: -24,
    justifyContent: "center",
    alignItems: "center",
  },
});
