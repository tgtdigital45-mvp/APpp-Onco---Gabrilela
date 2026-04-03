import React, { useState } from "react";
import { View } from "react-native";
import { Tabs } from "expo-router";
import { 
  Activity, 
  ClipboardList, 
  Pill,
  UserCircle,
  Calendar,
} from "lucide-react-native";
import { FABButton } from "../../src/components/FABButton";
import { QuickActionsModal } from "../../src/components/QuickActionsModal";
import { tokens } from "../../src/theme/tokens";

export default function TabsLayout() {
  const [isModalVisible, setIsModalVisible] = useState(false);

  return (
    <>
      <Tabs
        screenOptions={{
          tabBarActiveTintColor: tokens.colors.primary,
          tabBarInactiveTintColor: tokens.colors.text.muted,
          headerStyle: {
            backgroundColor: tokens.colors.background,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 1,
            borderBottomColor: tokens.colors.border,
          },
          headerTitleStyle: {
            fontWeight: "bold",
            fontSize: 18,
            color: tokens.colors.text.primary,
          },
          tabBarStyle: {
            position: "absolute",
            bottom: 20,
            left: 20,
            right: 20,
            backgroundColor: tokens.colors.background,
            borderRadius: tokens.radius.xl,
            height: 64,
            paddingBottom: 0, // Desativado para alinhar ícones no centro do floating
            borderTopWidth: 0,
            ...tokens.shadows.lg,
          },
          tabBarShowLabel: false, // Visual mais limpo 'iOS-like'
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: "Início",
            headerTitle: "Meu Dashboard",
            tabBarIcon: ({ color }) => <Activity size={24} color={color} />,
          }}
        />

        <Tabs.Screen
          name="exams"
          options={{
            title: "Exames",
            headerTitle: "Exames e Laudos",
            tabBarIcon: ({ color }) => <ClipboardList size={24} color={color} />,
          }}
        />

        <Tabs.Screen
          name="agenda"
          options={{
            title: "Agenda",
            headerTitle: "Agenda Médica",
            tabBarIcon: ({ color }) => <Calendar size={24} color={color} />,
          }}
        />

        {/* Central Action Button */}
        <Tabs.Screen
          name="plus"
          options={{
            title: "",
            tabBarButton: () => (
              <FABButton onPress={() => setIsModalVisible(true)} />
            ),
          }}
        />

        <Tabs.Screen
          name="medications"
          options={{
            title: "Remédios",
            headerTitle: "Medicamentos",
            tabBarIcon: ({ color }) => <Pill size={24} color={color} />,
          }}
        />

        <Tabs.Screen
          name="profile"
          options={{
            title: "Perfil",
            headerTitle: "Minha Conta",
            tabBarIcon: ({ color }) => <UserCircle size={24} color={color} />,
          }}
        />

        {/* Hidden Tabs (accessible via UI or Quick Actions) */}
        <Tabs.Screen
          name="symptoms"
          options={{ href: null }} 
        />
        <Tabs.Screen
          name="questions"
          options={{ href: null }} 
        />
        <Tabs.Screen
          name="leaves"
          options={{ href: null }} 
        />
        <Tabs.Screen
          name="gallery"
          options={{ href: null }} 
        />
      </Tabs>

      <QuickActionsModal 
        isVisible={isModalVisible} 
        onClose={() => setIsModalVisible(false)} 
      />
    </>
  );
}
