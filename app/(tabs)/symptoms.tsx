import React, { useState, useEffect } from "react";
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  ActivityIndicator,
  Alert,
  Dimensions
} from "react-native";
import { 
  Thermometer, 
  Wind, 
  AlertCircle, 
  BatteryLow, 
  Utensils, 
  Plus, 
  History,
  CheckCircle2,
  Trash2,
  Clock,
  ChevronRight
} from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";
import { useRouter } from "expo-router";
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";
import { AppCard } from "../../src/components/AppCard";
import { AppButton } from "../../src/components/AppButton";

const { width } = Dimensions.get("window");

const SINTOMAS_COMUNS = [
  { id: "febre", label: "Febre", icon: Thermometer, color: tokens.colors.status.error },
  { id: "nausea", label: "Náusea", icon: Wind, color: tokens.colors.primary },
  { id: "dor", label: "Dor", icon: AlertCircle, color: tokens.colors.status.error },
  { id: "cansaco", label: "Cansaço", icon: BatteryLow, color: tokens.colors.status.warning },
  { id: "appetite", label: "Apetite", icon: Utensils, color: tokens.colors.secondary },
];

export default function SymptomsScreen() {
  const router = useRouter();
  const [selectedSymptom, setSelectedSymptom] = useState<string | null>(null);
  const [intensity, setIntensity] = useState(5);
  const [notes, setNotes] = useState("");
  const [temperature, setTemperature] = useState("");
  const [symptomTime, setSymptomTime] = useState(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    fetchHistory();
  }, []);

  async function fetchHistory() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("symptoms_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("data_ocorrencia", { ascending: false })
        .limit(10);

      if (error) throw error;
      setHistory(data || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleSave() {
    if (!selectedSymptom) {
      Alert.alert("Erro", "Selecione um sintoma primeiro.");
      return;
    }

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const finalNotes = `[${symptomTime}]${temperature ? ` ${temperature}°C -` : ""} ${notes}`;

      const { error } = await supabase.from("symptoms_logs").insert({
        user_id: user.id,
        tipo_sintoma: selectedSymptom,
        intensidade: intensity,
        anotacoes: finalNotes,
      });

      if (error) throw error;

      Alert.alert("Sucesso", "Sintoma registrado com sucesso!");
      setSelectedSymptom(null);
      setNotes("");
      setIntensity(5);
      fetchHistory();
    } catch (e: any) {
      Alert.alert("Erro", e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteSymptom(id: string) {
    Alert.alert(
      "Excluir Registro",
      "Deseja remover este registro de sintoma?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("symptoms_logs")
                .delete()
                .eq("id", id);
              
              if (error) throw error;
              fetchHistory();
            } catch (e: any) {
              Alert.alert("Erro", e.message);
            }
          }
        }
      ]
    );
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: tokens.colors.background }} showsVerticalScrollIndicator={false}>
      {/* Header Premium */}
      <View style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 24, backgroundColor: tokens.colors.surface }}>
        <AppText variant="title" weight="bold">Diário de Sintomas</AppText>
        <AppText variant="body" color="muted" style={{ marginTop: 4 }}>Como você se sente hoje?</AppText>
      </View>

      <View style={{ padding: 24 }}>
        {/* Seletor de Sintomas Estilo Grid Heroico */}
        <AppCard padding={20} style={{ marginBottom: 24 }}>
          <AppText variant="label" style={{ marginBottom: 16 }}>Qual seu sintoma agora?</AppText>
          <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
            {SINTOMAS_COMUNS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedSymptom === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  onPress={() => setSelectedSymptom(item.id)}
                  style={{ 
                    alignItems: "center", 
                    width: (width - 88) / 5,
                    padding: 8,
                    borderRadius: 16,
                    backgroundColor: isSelected ? tokens.colors.primaryLight : tokens.colors.background,
                    borderWidth: 1,
                    borderColor: isSelected ? tokens.colors.primary : "transparent"
                  }}
                >
                  <Icon size={24} color={isSelected ? tokens.colors.primary : tokens.colors.text.muted} />
                  <AppText size={8} weight="bold" style={{ marginTop: 6, color: isSelected ? tokens.colors.primaryDark : tokens.colors.text.muted, textTransform: "uppercase" }}>
                    {item.label}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </AppCard>

        {selectedSymptom && (
          <AppCard glass padding={24} style={{ marginBottom: 32 }}>
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 24 }}>
              <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: tokens.colors.primary, alignItems: "center", justifyContent: "center", marginRight: 12 }}>
                <Plus size={20} color="white" />
              </View>
              <AppText variant="subtitle" weight="bold">Novo Registro</AppText>
            </View>

            {selectedSymptom !== 'febre' && (
              <View style={{ marginBottom: 24 }}>
                <AppText variant="label" style={{ marginBottom: 12 }}>Intensidade: {intensity}</AppText>
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                    <TouchableOpacity
                      key={num}
                      onPress={() => setIntensity(num)}
                      style={{ 
                        width: 28, 
                        height: 28, 
                        borderRadius: 14, 
                        alignItems: "center", 
                        justifyContent: "center", 
                        backgroundColor: intensity === num ? tokens.colors.primary : tokens.colors.background,
                        borderWidth: 1,
                        borderColor: tokens.colors.border
                      }}
                    >
                      <AppText size={10} weight="bold" style={{ color: intensity === num ? "white" : tokens.colors.text.primary }}>
                        {num}
                      </AppText>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            )}

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              <View style={{ width: "48%" }}>
                <AppText variant="label" style={{ marginBottom: 8 }}>Horário</AppText>
                <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: tokens.colors.background, borderRadius: 12, borderWidth: 1, borderColor: tokens.colors.border, paddingHorizontal: 12 }}>
                  <Clock size={16} color={tokens.colors.text.muted} />
                  <TextInput
                    style={{ flex: 1, padding: 12, color: tokens.colors.text.primary, fontWeight: "bold" }}
                    value={symptomTime}
                    onChangeText={setSymptomTime}
                    placeholder="14:30"
                    maxLength={5}
                  />
                </View>
              </View>
              {selectedSymptom === 'febre' && (
                <View style={{ width: "48%" }}>
                  <AppText variant="label" style={{ marginBottom: 8 }}>Temperatura (°C)</AppText>
                  <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: tokens.colors.background, borderRadius: 12, borderWidth: 1, borderColor: tokens.colors.border, paddingHorizontal: 12 }}>
                    <Thermometer size={16} color={tokens.colors.status.error} />
                    <TextInput
                      style={{ flex: 1, padding: 12, color: tokens.colors.text.primary, fontWeight: "bold" }}
                      value={temperature}
                      onChangeText={setTemperature}
                      placeholder="37.5"
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </View>

            <AppText variant="label" style={{ marginBottom: 8 }}>Observações</AppText>
            <TextInput
              style={{ 
                backgroundColor: tokens.colors.background, 
                borderRadius: 12, 
                borderWidth: 1, 
                borderColor: tokens.colors.border, 
                padding: 16, 
                color: tokens.colors.text.primary,
                minHeight: 80,
                textAlignVertical: "top"
              }}
              placeholder="Ex: Tive náuseas após o café da manhã..."
              multiline
              value={notes}
              onChangeText={setNotes}
            />

            <AppButton 
              title="Salvar Sintoma"
              loading={loading}
              style={{ marginTop: 24 }}
              onPress={handleSave}
            />
          </AppCard>
        )}

        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
           <History size={20} color={tokens.colors.primary} />
           <AppText variant="subtitle" weight="bold" style={{ marginLeft: 8 }}>Histórico Recente</AppText>
        </View>

        {history.length > 0 ? (
          history.map((log) => {
            const symptomInfo = SINTOMAS_COMUNS.find(s => s.id === log.tipo_sintoma);
            return (
              <AppCard key={log.id} variant="flat" style={{ marginBottom: 16, borderLeftWidth: 4, borderLeftColor: symptomInfo?.color || tokens.colors.primary }}>
                 <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: tokens.colors.background, alignItems: "center", justifyContent: "center" }}>
                       {symptomInfo ? <symptomInfo.icon size={22} color={symptomInfo.color} /> : <AlertCircle size={22} color={tokens.colors.text.muted} />}
                    </View>
                    <View style={{ marginLeft: 16, flex: 1 }}>
                       <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                          <AppText weight="bold" style={{ textTransform: "capitalize" }}>{log.tipo_sintoma}</AppText>
                          <AppText variant="caption">{new Date(log.data_ocorrencia).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</AppText>
                       </View>
                       <View style={{ flexDirection: "row", alignItems: "center", marginTop: 2 }}>
                          {log.tipo_sintoma !== 'febre' && (
                            <AppText size={10} weight="bold" color="muted">Intensidade: {log.intensidade}/10 • </AppText>
                          )}
                          <AppText size={10} weight="bold" color="muted">
                             {new Date(log.data_ocorrencia).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                          </AppText>
                       </View>
                    </View>
                    <TouchableOpacity onPress={() => handleDeleteSymptom(log.id)} style={{ padding: 8 }}>
                       <Trash2 size={18} color={tokens.colors.status.error} opacity={0.5} />
                    </TouchableOpacity>
                 </View>
                 {log.anotacoes && (
                   <AppText variant="caption" style={{ marginTop: 12, fontStyle: "italic", opacity: 0.8 }}>
                      "{log.anotacoes.replace(/\[\d{2}:\d{2}\]/, '').trim()}"
                   </AppText>
                 )}
              </AppCard>
            );
          })
        ) : (
          <View style={{ padding: 40, alignItems: "center", borderStyle: "dashed", borderWidth: 2, borderColor: tokens.colors.border, borderRadius: 24 }}>
            <CheckCircle2 size={48} color={tokens.colors.text.muted} opacity={0.2} />
            <AppText variant="label" style={{ marginTop: 16 }}>Nenhum sintoma registrado.</AppText>
            <AppText variant="caption" align="center" style={{ marginTop: 8 }}>Tudo sob controle! Suas anotações aparecerão aqui.</AppText>
          </View>
        )}
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}
