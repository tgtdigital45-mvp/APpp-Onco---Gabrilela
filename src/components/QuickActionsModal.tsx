import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  Dimensions,
  StyleSheet,
  Alert,
} from "react-native";
import {
  X,
  FileText,
  Activity,
  Pill,
  ClipboardList,
  Image as ImageIcon,
  HelpCircle,
  Scan,
  Zap,
  Maximize,
  CheckSquare,
  Stethoscope
} from "lucide-react-native";
import { useRouter } from "expo-router";

const { width } = Dimensions.get("window");

interface QuickActionsModalProps {
  isVisible: boolean;
  onClose: () => void;
}

const ACTIONS = [
  { 
    id: "chemo", 
    label: "QUIMIOTERAPIA", 
    icon: Zap, 
    color: "#f43f5e", 
    bgColor: "#fff1f2",
    route: "/medications" 
  },
  { 
    id: "exams", 
    label: "EXAMES", 
    icon: FileText, 
    color: "#6366f1", 
    bgColor: "#eef2ff",
    route: "/exams" 
  },
  { 
    id: "agenda", 
    label: "AGENDAMENTO", 
    icon: Activity, 
    color: "#10b981", 
    bgColor: "#f0fdf4",
    route: "/agenda" 
  },
  { 
    id: "meds", 
    label: "MEDICAMENTO", 
    icon: Pill, 
    color: "#f59e0b", 
    bgColor: "#fffbeb",
    route: "/medications" 
  },
  { 
    id: "symptom", 
    label: "SINTOMA", 
    icon: Stethoscope, 
    color: "#8b5cf6", 
    bgColor: "#f5f3ff",
    route: "/symptoms" 
  },
  { 
    id: "doubt", 
    label: "DÚVIDA", 
    icon: HelpCircle, 
    color: "#3b82f6", 
    bgColor: "#eff6ff",
    route: "/questions" 
  },
  { 
    id: "license", 
    label: "LICENÇA", 
    icon: CheckSquare, 
    color: "#14b8a6", 
    bgColor: "#f0fdfa",
    route: "/leaves" 
  },
  { 
    id: "photo", 
    label: "FOTO", 
    icon: ImageIcon, 
    color: "#db2777", 
    bgColor: "#fdf2f8",
    route: "/gallery" 
  },
];

export function QuickActionsModal({ isVisible, onClose }: QuickActionsModalProps) {
  const router = useRouter();

  const handleAction = (route: string | null, label: string) => {
    onClose();
    if (route) {
      router.push(route as any);
    } else {
      Alert.alert(label, "Funcionalidade disponível em breve.");
    }
  };

  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.backdrop} />
        
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <View className="flex-row justify-between items-center mb-8 px-2">
              <Text className="text-2xl font-black text-slate-800 tracking-tight">Novo Registro</Text>
              <TouchableOpacity 
                onPress={onClose}
                className="bg-slate-100 w-10 h-10 rounded-full items-center justify-center"
              >
                <X size={20} color="#94a3b8" />
              </TouchableOpacity>
            </View>

            <View style={styles.gridContainer}>
              {ACTIONS.map((action) => (
                <TouchableOpacity
                  key={action.id}
                  onPress={() => handleAction(action.route, action.label)}
                  activeOpacity={0.7}
                  style={[
                    styles.gridItem,
                    { backgroundColor: action.bgColor }
                  ]}
                >
                  <action.icon size={28} color={action.color} strokeWidth={2.5} />
                  <Text 
                    style={{ color: action.color, fontSize: 9, fontWeight: "900", marginTop: 8, letterSpacing: 0.5 }}
                    className="text-center px-1 uppercase"
                  >
                    {action.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  modalContainer: {
    paddingHorizontal: 20,
  },
  modalContent: {
    backgroundColor: "white",
    width: "100%",
    borderRadius: 48,
    paddingHorizontal: 20,
    paddingTop: 32,
    paddingBottom: 32,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.15,
    shadowRadius: 30,
    elevation: 25,
  },
  gridContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridItem: {
    width: (width - 80) / 2, // Ajustado para garantir 2 colunas com margem
    marginBottom: 12,
    paddingVertical: 18,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(0,0,0,0.02)",
  }
});
