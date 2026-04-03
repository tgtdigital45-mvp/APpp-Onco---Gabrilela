import React, { useState, useEffect } from "react";
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert, 
  Switch, 
  ActivityIndicator,
  Dimensions
} from "react-native";
import { 
  Pill, 
  Plus, 
  Clock, 
  Bell, 
  Trash2, 
  BellRing, 
  Calendar, 
  ChevronRight, 
  Info, 
  Edit,
  Activity,
  CheckCircle2
} from "lucide-react-native";
import { notificationService } from "../../src/services/NotificationService";
import { supabase } from "../../src/lib/supabase";
import { useRouter } from "expo-router";
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";
import { AppCard } from "../../src/components/AppCard";
import { AppButton } from "../../src/components/AppButton";

const { width } = Dimensions.get("window");

// Configuração delegada ao NotificationService


const FREQUENCIAS = [
    { value: 4, label: "4 em 4h" },
    { value: 6, label: "6 em 6h" },
    { value: 8, label: "8 em 8h" },
    { value: 12, label: "12 em 12h" },
    { value: 24, label: "1x ao dia" },
    { value: 0, label: "SOS" },
];

export default function MedicationsScreen() {
  const router = useRouter();
  const [meds, setMeds] = useState<any[]>([]);
  const [cycles, setCycles] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [dosage, setDosage] = useState("");
  const [frequency, setFrequency] = useState(8);
  const [firstDoseTime, setFirstDoseTime] = useState("08:00");
  const [loading, setLoading] = useState(false);
  const [adding, setAdding] = useState(false);
  const [addingCycle, setAddingCycle] = useState(false);
  const [editingMedId, setEditingMedId] = useState<string | null>(null);
  const [editingCycleId, setEditingCycleId] = useState<string | null>(null);

  // Estados para novo ciclo
  const [cycleName, setCycleName] = useState("");
  const [cycleDuration, setCycleDuration] = useState("21");
  const [cycleStart, setCycleStart] = useState("");

  useEffect(() => {
    requestPermissions();
    fetchData();
  }, []);

  // Funções de formatação de data
  function toBRDate(isoDate: string) {
    if (!isoDate) return "";
    const [year, month, day] = isoDate.split("-");
    return `${day}/${month}/${year}`;
  }

  function toISODate(brDate: string) {
    if (!brDate) return "";
    const [day, month, year] = brDate.split("/");
    if (!day || !month || !year) return brDate;
    return `${year}-${month}-${day}`;
  }

  function getLocalDate(dateString: string) {
    const [year, month, day] = dateString.split("-").map(Number);
    return new Date(year, month - 1, day);
  }

  async function fetchData() {
    setLoading(true);
    await Promise.all([fetchMeds(), fetchCycles()]);
    setLoading(false);
  }

  async function requestPermissions() {
    // A permissão agora é gerenciada pelo NotificationService durante o agendamento
    // Mas podemos manter uma chamada de aquecimento aqui se desejado
  }

  async function fetchMeds() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("medications")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setMeds(data || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function fetchCycles() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("treatment_cycles")
        .select("*")
        .eq("user_id", user.id)
        .order("start_date", { ascending: false });

      if (error) throw error;
      setCycles(data || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function handleAddCycle() {
    if (!cycleName) return Alert.alert("Erro", "Digite o nome do protocolo.");
    
    if (cycleStart && !/^\d{2}\/\d{2}\/\d{4}$/.test(cycleStart)) {
      return Alert.alert("Erro", "Formato de data inválido. Use DD/MM/AAAA");
    }
    
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      if (editingCycleId) {
        const { error } = await supabase
          .from("treatment_cycles")
          .update({
            name: cycleName,
            start_date: toISODate(cycleStart),
            cycle_duration_days: parseInt(cycleDuration),
          })
          .eq("id", editingCycleId);
        
        if (error) throw error;
        Alert.alert("Sucesso", "Ciclo atualizado!");
      } else {
        const { error } = await supabase.from("treatment_cycles").insert({
          user_id: user.id,
          name: cycleName,
          start_date: toISODate(cycleStart) || new Date().toISOString().split('T')[0],
          cycle_duration_days: parseInt(cycleDuration),
          current_cycle_number: 1
        });
        if (error) throw error;
        Alert.alert("Sucesso", "Ciclo configurado!");
      }

      setAddingCycle(false);
      setEditingCycleId(null);
      setCycleName("");
      setCycleStart("");
      fetchCycles();
    } catch (e: any) {
      Alert.alert("Erro", e.message);
    } finally {
      setLoading(false);
    }
  }

  async function deleteCycle(id: string) {
    Alert.alert("Excluir", "Deseja remover este ciclo?", [
      { text: "Cancelar" },
      { 
        text: "Excluir", 
        onPress: async () => {
          await supabase.from("treatment_cycles").delete().eq("id", id);
          fetchCycles();
        }
      }
    ]);
  }

  function startEditCycle(cycle: any) {
    setEditingCycleId(cycle.id);
    setCycleName(cycle.name);
    setCycleDuration(String(cycle.cycle_duration_days));
    setCycleStart(toBRDate(cycle.start_date));
    setAddingCycle(true);
  }

  async function handleAddMed() {
    if (!name) return Alert.alert("Erro", "Digite o nome do remédio.");

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      if (editingMedId) {
        const { error } = await supabase
          .from("medications")
          .update({
            nome: name,
            dosagem: dosage,
            frequencia_horas: frequency,
            horario_padrao: frequency > 0 ? firstDoseTime : null,
          })
          .eq("id", editingMedId);
        
        if (error) throw error;
        if (frequency > 0) {
          await scheduleNotification({ nome: name, dosagem: dosage, frequencia_horas: frequency });
        }
        Alert.alert("Sucesso", "Medicamento atualizado!");
      } else {
        const { data, error } = await supabase.from("medications").insert({
          user_id: user.id,
          nome: name,
          dosagem: dosage,
          frequencia_horas: frequency,
          horario_padrao: frequency > 0 ? firstDoseTime : null,
          ativo: true
        }).select().single();

        if (error) throw error;
        if (frequency > 0) {
          await scheduleNotification(data);
        }
        Alert.alert("Sucesso", "Remédio cadastrado!");
      }

      setAdding(false);
      setEditingMedId(null);
      setName("");
      setDosage("");
      fetchMeds();
    } catch (e: any) {
      Alert.alert("Erro no Upload", e.message);
    } finally {
      setLoading(false);
    }
  }

  function startEditMed(med: any) {
    setEditingMedId(med.id);
    setName(med.nome);
    setDosage(med.dosagem);
    setFrequency(med.frequencia_horas);
    setFirstDoseTime(med.horario_padrao || "08:00");
    setAdding(true);
  }

  async function scheduleNotification(med: any) {
    const seconds = med.frequencia_horas * 3600;
    await notificationService.scheduleLocalNotification(
      "Hora do Remédio! 💊",
      `Está na hora de tomar: ${med.nome} (${med.dosagem})`,
      seconds
    );
  }

  async function toggleMed(id: string, active: boolean) {
    try {
      const { error } = await supabase
        .from("medications")
        .update({ ativo: !active })
        .eq("id", id);

      if (error) throw error;
      if (active) {
        await notificationService.cancelAllNotifications(); 
      }
      fetchMeds();
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteMed(id: string) {
    Alert.alert("Excluir", "Deseja remover este medicamento?", [
      { text: "Cancelar" },
      { 
        text: "Excluir", 
        onPress: async () => {
          await supabase.from("medications").delete().eq("id", id);
          fetchMeds();
        }
      }
    ]);
  }

  return (
    <ScrollView style={{ flex: 1, backgroundColor: tokens.colors.background }} showsVerticalScrollIndicator={false}>
      {/* Header Premium */}
      <View style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 24, backgroundColor: tokens.colors.surface }}>
        <AppText variant="title" weight="bold">Tratamento</AppText>
        <AppText variant="body" color="muted" style={{ marginTop: 4 }}>Gerencie seus ciclos e medicações</AppText>
      </View>

      <View style={{ padding: 24 }}>
        {/* Seção CICLOS */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
             <Calendar size={20} color={tokens.colors.primary} />
             <AppText variant="subtitle" weight="bold" style={{ marginLeft: 8 }}>Protocolos Ativos</AppText>
          </View>
          <TouchableOpacity 
            onPress={() => setAddingCycle(!addingCycle)}
            style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center" }}
          >
            <Plus size={20} color={tokens.colors.primary} />
          </TouchableOpacity>
        </View>

        {addingCycle && (
          <AppCard glass padding={24} style={{ marginBottom: 24 }}>
             <AppText variant="label" style={{ marginBottom: 16 }}>{editingCycleId ? 'Editar Protocolo' : 'Novo Protocolo'}</AppText>
             
             <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Nome do Protocolo</AppText>
             <TextInput
               style={{ backgroundColor: tokens.colors.background, borderRadius: 12, padding: 12, marginBottom: 16, color: tokens.colors.text.primary, borderWidth: 1, borderColor: tokens.colors.border }}
               placeholder="Ex: AC-T, Carboplatina..."
               value={cycleName}
               onChangeText={setCycleName}
             />

             <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <View style={{ width: "48%" }}>
                   <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Duração (Dias)</AppText>
                   <TextInput
                     keyboardType="numeric"
                     style={{ backgroundColor: tokens.colors.background, borderRadius: 12, padding: 12, color: tokens.colors.text.primary, borderWidth: 1, borderColor: tokens.colors.border }}
                     value={cycleDuration}
                     onChangeText={setCycleDuration}
                   />
                </View>
                <View style={{ width: "48%" }}>
                   <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Data Início</AppText>
                   <TextInput
                     placeholder="DD/MM/AAAA"
                     style={{ backgroundColor: tokens.colors.background, borderRadius: 12, padding: 12, color: tokens.colors.text.primary, borderWidth: 1, borderColor: tokens.colors.border }}
                     value={cycleStart}
                     onChangeText={setCycleStart}
                   />
                </View>
             </View>

             <AppButton 
                title={editingCycleId ? "Salvar Alterações" : "Criar Ciclo"}
                loading={loading}
                style={{ marginTop: 24 }}
                onPress={handleAddCycle}
             />
             {editingCycleId && (
               <TouchableOpacity onPress={() => { setEditingCycleId(null); setAddingCycle(false); }} style={{ marginTop: 12, alignSelf: "center" }}>
                 <AppText size={10} weight="bold" color="muted">CANCELAR</AppText>
               </TouchableOpacity>
             )}
          </AppCard>
        )}

        {cycles.map(cycle => {
           const startDate = getLocalDate(cycle.start_date);
           const diffTime = new Date().getTime() - startDate.getTime();
           const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
           const currentDay = diffDays > cycle.cycle_duration_days ? cycle.cycle_duration_days : diffDays;

           return (
             <AppCard key={cycle.id} variant="outline" style={{ marginBottom: 24, padding: 20 }}>
                <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" }}>
                   <View>
                      <AppText weight="bold" size={18}>{cycle.name}</AppText>
                      <AppText variant="caption">Iniciado em {toBRDate(cycle.start_date)}</AppText>
                   </View>
                   <View style={{ flexDirection: "row" }}>
                      <TouchableOpacity onPress={() => startEditCycle(cycle)} style={{ marginRight: 12 }}>
                         <Edit size={18} color={tokens.colors.primary} />
                      </TouchableOpacity>
                      <TouchableOpacity onPress={() => deleteCycle(cycle.id)}>
                         <Trash2 size={18} color={tokens.colors.status.error} opacity={0.5} />
                      </TouchableOpacity>
                   </View>
                </View>
                
                <View style={{ backgroundColor: tokens.colors.primaryLight, alignSelf: "flex-start", paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, marginTop: 12 }}>
                   <AppText size={10} weight="bold" style={{ color: tokens.colors.primaryDark }}>DIA {currentDay} DE {cycle.cycle_duration_days}</AppText>
                </View>

                {/* Mini Tracker */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row", marginTop: 16 }}>
                   {Array.from({ length: cycle.cycle_duration_days }).map((_, i) => {
                      const day = i + 1;
                      const isToday = day === currentDay;
                      const isInfusion = day === 1 || day === 8 || day === 15;
                      return (
                        <View key={i} style={{ 
                          width: 32, 
                          height: 40, 
                          borderRadius: 8, 
                          marginRight: 8, 
                          alignItems: "center", 
                          justifyContent: "center",
                          backgroundColor: isToday ? tokens.colors.primary : tokens.colors.background,
                          borderWidth: 1,
                          borderColor: isInfusion ? tokens.colors.status.error : tokens.colors.border
                        }}>
                           <AppText size={8} weight="bold" style={{ color: isToday ? "white" : tokens.colors.text.muted }}>D{day}</AppText>
                           {isInfusion && <View style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: isToday ? "white" : tokens.colors.status.error, marginTop: 2 }} />}
                        </View>
                      );
                   })}
                </ScrollView>
             </AppCard>
           );
        })}

        {/* Seção MEDICAMENTOS */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 24, marginBottom: 20 }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
             <Pill size={20} color={tokens.colors.primary} />
             <AppText variant="subtitle" weight="bold" style={{ marginLeft: 8 }}>Medicamentos fixos</AppText>
          </View>
          <TouchableOpacity 
            onPress={() => setAdding(!adding)}
            style={{ width: 32, height: 32, borderRadius: 10, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center" }}
          >
            <Plus size={20} color={tokens.colors.primary} />
          </TouchableOpacity>
        </View>

        {adding && (
          <AppCard glass padding={24} style={{ marginBottom: 24 }}>
             <AppText variant="label" style={{ marginBottom: 16 }}>{editingMedId ? 'Editar Medicamento' : 'Novo Medicamento'}</AppText>
             
             <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Nome</AppText>
             <TextInput
               style={{ backgroundColor: tokens.colors.background, borderRadius: 12, padding: 12, marginBottom: 16, color: tokens.colors.text.primary, borderWidth: 1, borderColor: tokens.colors.border }}
               placeholder="Ex: Tamoxifeno"
               value={name}
               onChangeText={setName}
             />

             <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Dosagem</AppText>
             <TextInput
               style={{ backgroundColor: tokens.colors.background, borderRadius: 12, padding: 12, marginBottom: 16, color: tokens.colors.text.primary, borderWidth: 1, borderColor: tokens.colors.border }}
               placeholder="Ex: 20mg"
               value={dosage}
               onChangeText={setDosage}
             />

             <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Frequência</AppText>
             <View style={{ flexDirection: "row", flexWrap: "wrap", marginBottom: 16 }}>
               {FREQUENCIAS.map(f => (
                 <TouchableOpacity 
                   key={f.value} 
                   onPress={() => setFrequency(f.value)}
                   style={{ 
                     paddingHorizontal: 12, 
                     paddingVertical: 6, 
                     borderRadius: 20, 
                     marginRight: 8, 
                     marginBottom: 8,
                     backgroundColor: frequency === f.value ? tokens.colors.primary : tokens.colors.background,
                     borderWidth: 1,
                     borderColor: tokens.colors.border
                   }}
                 >
                   <AppText size={10} weight="bold" style={{ color: frequency === f.value ? "white" : tokens.colors.text.muted }}>{f.label}</AppText>
                 </TouchableOpacity>
               ))}
             </View>

             {frequency > 0 && (
               <View>
                  <AppText size={10} weight="bold" color="muted" style={{ marginBottom: 8, textTransform: "uppercase" }}>Primeira Dose</AppText>
                  <View style={{ flexDirection: "row", alignItems: "center", backgroundColor: tokens.colors.background, borderRadius: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: tokens.colors.border }}>
                     <Clock size={16} color={tokens.colors.text.muted} />
                     <TextInput
                       style={{ flex: 1, padding: 12, color: tokens.colors.text.primary, fontWeight: "bold" }}
                       value={firstDoseTime}
                       onChangeText={setFirstDoseTime}
                       placeholder="08:00"
                       maxLength={5}
                     />
                  </View>
               </View>
             )}

             <AppButton 
                title={editingMedId ? "Atualizar" : "Salvar Medicamento"}
                loading={loading}
                style={{ marginTop: 24 }}
                onPress={handleAddMed}
             />
          </AppCard>
        )}

        {meds.map(med => (
          <AppCard key={med.id} variant="flat" style={{ marginBottom: 12, padding: 16 }}>
             <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: med.ativo ? tokens.colors.primaryLight : tokens.colors.background, alignItems: "center", justifyContent: "center" }}>
                   <Pill size={22} color={med.ativo ? tokens.colors.primary : tokens.colors.text.muted} />
                </View>
                <View style={{ marginLeft: 16, flex: 1 }}>
                   <AppText weight="bold" size={16} color={med.ativo ? "primary" : "muted"}>{med.nome}</AppText>
                   <AppText variant="caption">{med.dosagem} • {med.frequencia_horas > 0 ? `${med.frequencia_horas}h em ${med.frequencia_horas}h` : 'Uso SOS'}</AppText>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                   <Switch 
                     value={med.ativo}
                     onValueChange={() => toggleMed(med.id, med.ativo)}
                     trackColor={{ false: tokens.colors.border, true: tokens.colors.primaryLight }}
                     thumbColor={med.ativo ? tokens.colors.primary : tokens.colors.text.muted}
                   />
                   <TouchableOpacity onPress={() => startEditMed(med)} style={{ marginLeft: 12 }}>
                      <Edit size={18} color={tokens.colors.primary} />
                   </TouchableOpacity>
                   <TouchableOpacity onPress={() => deleteMed(med.id)} style={{ marginLeft: 8 }}>
                      <Trash2 size={18} color={tokens.colors.status.error} opacity={0.5} />
                   </TouchableOpacity>
                </View>
             </View>
          </AppCard>
        ))}
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}
