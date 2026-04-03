import React, { useEffect, useState, useCallback } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  Dimensions, 
  ActivityIndicator, 
  TouchableOpacity, 
  Alert
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { supabase } from "../../src/lib/supabase";
import { 
  Bell,
  Download,
  Activity,
  CheckCircle2,
  Circle,
  AlertCircle,
  Pill,
  Plus,
  Trash2,
  ChevronRight
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";
import { AppCard } from "../../src/components/AppCard";
import { AppButton } from "../../src/components/AppButton";

const { width } = Dimensions.get("window");

export default function Dashboard() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [activeChemoTab, setActiveChemoTab] = useState<'vermelha' | 'branca'>('vermelha');
  
  // States para dados reais
  const [nextDose, setNextDose] = useState<any>(null);
  const [biomarkers, setBiomarkers] = useState<any>(null);
  const [symptoms, setSymptoms] = useState<any[]>([]);
  const [chemoCycles, setChemoCycles] = useState<any[]>([]);
  const [medsToday, setMedsToday] = useState<any[]>([]);
  const [tumorMetrics, setTumorMetrics] = useState<any[]>([]);
  const [bloodCounts, setBloodCounts] = useState<any[]>([]);
  const [selectedBloodMetric, setSelectedBloodMetric] = useState<string>('leucocitos');
  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  const fetchDashboardData = useCallback(async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const [medsRes, biomarkersRes, symptomsRes, cyclesRes, tumorRes, bloodRes] = await Promise.all([
        supabase.from("medications").select("*").eq("user_id", user.id).eq("ativo", true).order("horario_padrao", { ascending: true }),
        supabase.from("biomarkers").select("*").eq("user_id", user.id).order("date_reported", { ascending: false }).limit(1),
        supabase.from("symptoms_logs").select("*").eq("user_id", user.id).order("data_ocorrencia", { ascending: false }).limit(5),
        supabase.from("treatment_cycles").select("*").eq("user_id", user.id).order("start_date", { ascending: false }),
        supabase.from("tumor_metrics").select("*").eq("user_id", user.id).order("data_medicao", { ascending: true }),
        supabase.from("blood_counts").select("*").eq("user_id", user.id).order("data_exame", { ascending: true }),
      ]);

      // Função para projetar doses do dia
      function calculateDoses(medsArray: any[]) {
        const todayDoses: any[] = [];

        medsArray.forEach(med => {
          if (!med.frequencia_horas || med.frequencia_horas === 0) {
            // SOS ou Sem frequência: Um registro fixo no dashboard
            todayDoses.push({ 
              ...med, 
              displayTime: med.horario_padrao || "--:--",
              sortKey: med.horario_padrao ? (parseInt(med.horario_padrao.split(':')[0]) * 60 + parseInt(med.horario_padrao.split(':')[1])) : 9999
            });
          } else if (med.horario_padrao) {
            // Freq > 0: Projetar todos os ciclos do dia (24h)
            let [h, m] = med.horario_padrao.split(':').map(Number);
            const interval = med.frequencia_horas;
            
            // Encontrar a primeira dose do dia (retrocedendo o máximo possível no dia atual)
            let firstHour = h;
            while (firstHour - interval >= 0) {
              firstHour -= interval;
            }

            // Projetar todas as doses desse medicamento nas 24h de hoje
            for (let currentH = firstHour; currentH < 24; currentH += interval) {
              const timeStr = `${String(currentH).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
              todayDoses.push({ 
                ...med, 
                displayTime: timeStr,
                sortKey: currentH * 60 + m
              });
            }
          }
        });

        return todayDoses.sort((a, b) => a.sortKey - b.sortKey);
      }

      // Processar Próxima Dose
      if (medsRes.data && medsRes.data.length > 0) {
        const allDoses = calculateDoses(medsRes.data);
        setMedsToday(allDoses);
        
        const now = new Date();
        const currentTime = now.getHours() * 60 + now.getMinutes();
        
        // Encontrar a dose mais próxima (futura ou se passou pouco tempo)
        const next = allDoses.find((d: any) => d.sortKey && d.sortKey > currentTime) || allDoses[0];
        setNextDose(next);
      }

      setBiomarkers(biomarkersRes.data?.[0] || null);
      setSymptoms(symptomsRes.data || []);
      setChemoCycles(cyclesRes.data || []);
      setTumorMetrics(tumorRes.data || []);
      setBloodCounts(bloodRes.data || []);
      
    } catch (e) {
      console.error("Erro ao carregar dashboard:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [fetchDashboardData])
  );

  async function handleRescheduleCycle(cycleId: string, daysToDelay: number) {
    try {
      const cycle = chemoCycles.find(c => c.id === cycleId);
      if (!cycle) return;

      const newStartDate = new Date(cycle.start_date);
      newStartDate.setDate(newStartDate.getDate() + daysToDelay);

      const { error } = await supabase
        .from("treatment_cycles")
        .update({ start_date: newStartDate.toISOString().split('T')[0] })
        .eq("id", cycleId);

      if (error) throw error;
      
      Alert.alert("Sucesso", "Cronograma atualizado! Recalculamos seus próximos dias de tratamento.");
      fetchDashboardData();
    } catch (e: any) {
      Alert.alert("Erro ao remarcar", e.message);
    }
  }

  function getChemoTasks(cycle: any) {
    const start = new Date(cycle.start_date);
    const today = new Date();
    const diffTime = today.getTime() - start.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    const tasks = [];
    
    // Regras básicas de oncologia para o checklist
    if (diffDays === 1 || diffDays === 8 || diffDays === 15) {
      tasks.push({ id: 'infusion', label: "Sessão de Infusão no Hospital", icon: "Activity", color: "#f43f5e" });
      tasks.push({ id: 'premed', label: "Tomar Pré-medicação (Antieméticos)", icon: "Pill", color: "#6366f1" });
    }
    
    if (diffDays === 14 || diffDays === 21) {
      tasks.push({ id: 'exam', label: "Realizar Hemograma de Controle", icon: "Activity", color: "#f59e0b" });
    }
    
    tasks.push({ id: 'hydration', label: "Hidratação Intensa (2.5L de água)", icon: "Activity", color: "#0ea5e9" });
    tasks.push({ id: 'temp', label: "Monitorar Temperatura (Registrar Febre)", icon: "Activity", color: "#f43f5e" });
    
    return { tasks, day: diffDays };
  }


  // Helpers de Formatação
  const getRemainingTime = (targetTime: string) => {
    if (!targetTime) return "";
    const [h, m] = targetTime.split(':').map(Number);
    const now = new Date();
    const target = new Date();
    target.setHours(h, m, 0);
    
    if (target < now) target.setDate(target.getDate() + 1);
    
    const diffMs = target.getTime() - now.getTime();
    const diffHrs = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    return `${diffHrs}h ${diffMins}m`;
  };

  const getSymptomColor = (intensity: number) => {
    if (intensity <= 3) return tokens.colors.status.success;
    if (intensity <= 7) return tokens.colors.status.warning;
    return tokens.colors.status.error;
  };

  if (loading) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: tokens.colors.background }}><ActivityIndicator color={tokens.colors.primary} /></View>;

  const tumorChartData = {
    labels: tumorMetrics.length > 0 ? tumorMetrics.map(m => new Date(m.data_medicao).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })) : ["Sem dados"],
    datasets: [{
      data: tumorMetrics.length > 0 ? tumorMetrics.map(m => Number(m.maior_eixo_mm)) : [0],
      color: (opacity = 1) => `rgba(244, 63, 94, ${opacity})`,
      strokeWidth: 2
    }]
  };

  const bloodChartData = {
    labels: bloodCounts.length > 0 ? bloodCounts.map(m => new Date(m.data_exame).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })) : ["Sem dados"],
    datasets: [{
      data: bloodCounts.length > 0 ? bloodCounts.map(m => Number(m[selectedBloodMetric]) || 0) : [0],
      color: (opacity = 1) => tokens.colors.primary,
      strokeWidth: 2
    }]
  };

  const latestBlood = bloodCounts.length > 0 ? bloodCounts[bloodCounts.length - 1] : null;

  const getMetricStatusColor = (val: number, min?: number, max?: number) => {
    if (!min || !max) return tokens.colors.text.primary;
    if (val < min || val > max) return tokens.colors.status.error;
    return tokens.colors.status.success;
  };

  const HemogramRow = ({ label, value, min, max, unit }: { label: string, value?: number, min?: number, max?: number, unit: string }) => (
    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: tokens.colors.surface }}>
      <AppText size={12} color="muted" style={{ flex: 1.2 }}>{label}</AppText>
      <View style={{ flexDirection: "row", alignItems: "center", flex: 2, justifyContent: "flex-end" }}>
        <AppText size={13} weight="bold" style={{ color: getMetricStatusColor(value || 0, min, max), marginRight: 12 }}>
          {value ? value.toLocaleString('pt-BR') : '--'} <AppText size={10} color="muted">{unit}</AppText>
        </AppText>
        <View style={{ backgroundColor: tokens.colors.surface, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, width: 80, alignItems: "center" }}>
          <AppText size={8} color="muted" weight="bold">{min || '--'} a {max || '--'}</AppText>
        </View>
      </View>
    </View>
  );


  return (
    <ScrollView style={{ flex: 1, backgroundColor: tokens.colors.background }} showsVerticalScrollIndicator={false}>
      {/* Header Estilo Screenshot */}
      <View style={{ paddingHorizontal: 24, paddingTop: 48, paddingBottom: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", borderBottomWidth: 1, borderBottomColor: tokens.colors.border }}>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={{ width: 48, height: 48, backgroundColor: tokens.colors.primaryLight, borderRadius: 24, alignItems: "center", justifyContent: "center" }}>
             <Activity size={24} color={tokens.colors.primary} />
          </View>
          <View style={{ marginLeft: 12 }}>
            <AppText variant="label" color="muted">Minha Jornada</AppText>
            <AppText variant="subtitle" weight="bold">AppOnco Hospital</AppText>
          </View>
        </View>
        <View style={{ flexDirection: "row" }}>
          <TouchableOpacity style={{ marginRight: 16 }}><Download size={22} color={tokens.colors.text.muted} /></TouchableOpacity>
          <TouchableOpacity><Bell size={22} color={tokens.colors.text.muted} /></TouchableOpacity>
        </View>
      </View>

      <View style={{ padding: 24 }}>
        {/* Card PRÓXIMA DOSE (Dinâmico) */}
        {nextDose && (
          <AppCard glass padding={24} style={{ backgroundColor: tokens.colors.primary, borderBottomWidth: 0 }}>
             <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View style={{ width: 56, height: 56, backgroundColor: "rgba(255,255,255,0.2)", borderRadius: 16, alignItems: "center", justifyContent: "center", marginRight: 16 }}>
                   <Pill size={32} color="white" />
                </View>
                <View>
                  <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 4 }}>
                    <AppText size={10} weight="bold" style={{ color: "rgba(255,255,255,0.8)", textTransform: "uppercase", marginRight: 8 }}>
                      {nextDose.frequencia_horas === 0 ? "Medicamento SOS" : "Próxima Tomada"}
                    </AppText>
                    {nextDose.displayTime && nextDose.displayTime !== "--:--" && (
                      (() => {
                        const timeStr = getRemainingTime(nextDose.displayTime);
                        const isImminent = timeStr.includes("0h") && parseInt(timeStr.split("h")[1]) < 15;
                        return isImminent ? (
                          <View style={{ backgroundColor: tokens.colors.status.error, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 }}>
                            <AppText size={8} weight="bold" color="white" style={{ fontStyle: "italic" }}>AGORA</AppText>
                          </View>
                        ) : null;
                      })()
                    )}
                  </View>
                  <AppText size={20} weight="bold" color="white">
                    {nextDose.nome}
                  </AppText>
                </View>
              </View>
              {nextDose.displayTime && nextDose.displayTime !== "--:--" && (
                <View style={{ alignItems: "flex-end" }}>
                  <AppText size={10} weight="bold" style={{ color: "rgba(255,255,255,0.8)", textTransform: "uppercase", marginBottom: 4 }}>em</AppText>
                  <AppText size={18} weight="bold" color="white">{getRemainingTime(nextDose.displayTime)}</AppText>
                </View>
              )}
            </View>
          </AppCard>
        )}

        {/* Card PERFIL CLÍNICO (Dinâmico) */}
        <AppCard variant="outline" style={{ marginTop: 24, padding: 20 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <AppText variant="label">Perfil Clínico</AppText>
              <View style={{ backgroundColor: tokens.colors.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                <AppText size={10} weight="bold" style={{ color: tokens.colors.primaryDark }}>Identidade do Tumor</AppText>
              </View>
           </View>
           {biomarkers ? (
             <View>
               <AppText weight="bold" style={{ fontSize: 16, marginBottom: 8 }}>
                 {biomarkers.her2_status} • ER {biomarkers.estrogen_receptor_pct}% • PR {biomarkers.progesterone_receptor_pct}%
               </AppText>
               <AppText variant="caption">Ki-67: {biomarkers.ki67_pct}% • Atualizado em {new Date(biomarkers.date_reported).toLocaleDateString('pt-BR')}</AppText>
             </View>
           ) : (
             <AppText weight="medium" color="muted" style={{ fontStyle: "italic" }}>Preencha seus biomarcadores na galeria de exames.</AppText>
           )}
        </AppCard>

        {/* Seção DIÁRIO DE SINTOMAS (Dinâmico) */}
        <View style={{ marginTop: 32 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <AppText variant="subtitle" weight="bold">Diário de Sintomas</AppText>
              <TouchableOpacity onPress={() => router.push("/symptoms")}>
                <AppText size={10} weight="bold" style={{ color: tokens.colors.primary, textTransform: "uppercase" }}>Ver Todos</AppText>
              </TouchableOpacity>
           </View>
           <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexDirection: "row" }}>
              {symptoms.length > 0 ? symptoms.map(s => (
                <AppCard key={s.id} variant="flat" padding={12} style={{ marginRight: 16, alignItems: "center", width: 110 }}>
                   <View style={{ backgroundColor: tokens.colors.background, width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginBottom: 8, ...tokens.shadows.sm }}>
                      <AppText weight="bold" size={18} style={{ color: getSymptomColor(s.intensidade) }}>{s.intensidade}</AppText>
                   </View>
                   <AppText size={10} weight="bold" align="center" style={{ textTransform: "uppercase", marginBottom: 2 }} numberOfLines={1}>{s.tipo_sintoma}</AppText>
                   <AppText variant="caption">{new Date(s.data_ocorrencia).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })}</AppText>
                </AppCard>
              )) : (
                <View style={{ padding: 20 }}>
                  <AppText color="muted" style={{ fontStyle: "italic" }}>Nenhum sintoma registrado recentemente.</AppText>
                </View>
              )}
           </ScrollView>
        </View>

        {/* Seção CHECKLIST DE QUIMIOTERAPIA - Interativo e Flexível */}
        <View style={{ marginTop: 40 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <AppText variant="subtitle" weight="bold">Checklist de Quimioterapia</AppText>
              <View style={{ flexDirection: "row" }}>
                 <TouchableOpacity 
                   onPress={() => setActiveChemoTab('vermelha')}
                   style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: activeChemoTab === 'vermelha' ? tokens.colors.primaryLight : "transparent" }}
                 >
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tokens.colors.status.error, marginRight: 4 }} />
                    <AppText size={10} weight="bold" style={{ color: activeChemoTab === 'vermelha' ? tokens.colors.primary : tokens.colors.text.muted }}>Vermelha</AppText>
                 </TouchableOpacity>
                 <TouchableOpacity 
                    onPress={() => setActiveChemoTab('branca')}
                    style={{ flexDirection: "row", alignItems: "center", paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8, backgroundColor: activeChemoTab === 'branca' ? tokens.colors.surfaceDarker : "transparent", marginLeft: 8 }}
                 >
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: tokens.colors.text.muted, marginRight: 4 }} />
                    <AppText size={10} weight="bold" style={{ color: activeChemoTab === 'branca' ? tokens.colors.text.primary : tokens.colors.text.muted }}>Branca</AppText>
                 </TouchableOpacity>
              </View>
           </View>

           {chemoCycles.length > 0 ? chemoCycles.filter(c => c.type?.toLowerCase().includes(activeChemoTab) || activeChemoTab === 'vermelha').slice(0,1).map(item => {
             const { tasks, day } = getChemoTasks(item);
             return (
               <View key={item.id}>
                 <AppCard glass style={{ backgroundColor: "#0f172a", marginBottom: 24 }}>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
                       <View>
                          <AppText color="white" weight="bold" size={20} style={{ fontStyle: "italic" }}>{item.name}</AppText>
                          <AppText size={10} weight="bold" style={{ color: "rgba(255,255,255,0.6)", textTransform: "uppercase", marginTop: 4 }}>Dia D{day} de {item.cycle_duration_days}</AppText>
                       </View>
                       <AppButton 
                         title="Remarcar"
                         size="sm"
                         variant="secondary"
                         onPress={() => {
                           Alert.alert(
                             "Adiar Quimioterapia",
                             "Quanto tempo deseja adiar o reinício do ciclo?",
                             [
                               { text: "7 dias", onPress: () => handleRescheduleCycle(item.id, 7) },
                               { text: "1 dia", onPress: () => handleRescheduleCycle(item.id, 1) },
                               { text: "Cancelar", style: "cancel" }
                             ]
                           );
                         }}
                       />
                    </View>

                    {/* Lista de Tarefas do Dia */}
                    <View style={{ gap: 12 }}>
                       {tasks.map(task => {
                         const isDone = completedTasks.includes(task.id);
                         return (
                           <TouchableOpacity 
                             key={task.id}
                             onPress={() => {
                               setCompletedTasks(prev => 
                                 isDone ? prev.filter(id => id !== task.id) : [...prev, task.id]
                               );
                             }}
                             style={{ padding: 16, borderRadius: 16, flexDirection: "row", alignItems: "center", borderWidth: 1, borderColor: isDone ? "rgba(16, 185, 129, 0.2)" : "rgba(255, 255, 255, 0.1)", backgroundColor: isDone ? "rgba(16, 185, 129, 0.1)" : "rgba(255, 255, 255, 0.05)" }}
                           >
                              <View style={{ width: 22, height: 22, borderWidth: 2, borderRadius: 11, marginRight: 12, alignItems: "center", justifyContent: "center", backgroundColor: isDone ? tokens.colors.status.success : "transparent", borderColor: isDone ? tokens.colors.status.success : "rgba(255,255,255,0.2)" }}>
                                 {isDone && <CheckCircle2 size={12} color="white" />}
                              </View>
                              <AppText size={13} weight="bold" style={{ flex: 1, color: isDone ? tokens.colors.status.success : "white", textDecorationLine: isDone ? 'line-through' : 'none' }}>{task.label}</AppText>
                              {!isDone && <ChevronRight size={16} color="white" style={{ opacity: 0.3 }} />}
                           </TouchableOpacity>
                         );
                       })}
                    </View>
                 </AppCard>
               </View>
             );
           }) : (
             <AppCard variant="flat" style={{ padding: 32, alignItems: "center", borderStyle: "dashed", borderColor: tokens.colors.border }}>
                <AlertCircle size={32} color={tokens.colors.text.muted} />
                <AppText variant="label" align="center" style={{ marginTop: 16 }}>Nenhum Ciclo Ativo</AppText>
                <AppText variant="caption" align="center" style={{ marginTop: 8 }}>Configure seu tratamento nas configurações para ver seu checklist heróico.</AppText>
             </AppCard>
           )}
        </View>

        {/* Seção MEDICAMENTOS DO DIA (Dinâmico) */}
        <View style={{ marginTop: 40 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <AppText variant="subtitle" weight="bold">Medicamentos do Dia</AppText>
              <TouchableOpacity style={{ backgroundColor: tokens.colors.primaryLight, width: 24, height: 24, borderRadius: 8, alignItems: "center", justifyContent: "center" }}>
                 <Plus size={16} color={tokens.colors.primary} />
              </TouchableOpacity>
           </View>

           {medsToday.length > 0 ? medsToday.map(med => (
             <AppCard key={med.id + med.displayTime} variant="elevated" padding={0} style={{ marginBottom: 12 }}>
                <TouchableOpacity style={{ padding: 16, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                   <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                      <View style={{ backgroundColor: tokens.colors.primaryLight, padding: 12, borderRadius: 16, marginRight: 16 }}>
                         <Pill size={24} color={tokens.colors.primary} />
                      </View>
                      <View>
                         <AppText weight="bold" size={14}>{med.nome}</AppText>
                         <AppText variant="caption">
                           {med.dosagem} • {med.displayTime === "--:--" ? 'Uso SOS' : `Horário: ${med.displayTime}`}
                         </AppText>
                      </View>
                   </View>
                  <View style={{ backgroundColor: tokens.colors.surface, width: 32, height: 32, borderRadius: 16, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: tokens.colors.border }}>
                    <CheckCircle2 size={20} color={tokens.colors.text.muted} />
                  </View>
                </TouchableOpacity>
             </AppCard>
           )) : (
             <AppText weight="medium" color="muted" align="center" style={{ fontStyle: "italic", padding: 16 }}>Nenhum medicamento ativo para hoje.</AppText>
           )}
        </View>

        {/* Seção MONITORAMENTO DE IMUNIDADE (Hemograma Completo) */}
        <AppCard variant="outline" style={{ marginTop: 40, padding: 24 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                 <Activity size={20} color={tokens.colors.primary} />
                 <AppText variant="subtitle" weight="bold" style={{ marginLeft: 8 }}>Monitoramento de Imunidade</AppText>
              </View>
              <View style={{ backgroundColor: tokens.colors.primaryLight, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 }}>
                <AppText size={9} weight="bold" style={{ color: tokens.colors.primaryDark }}>{latestBlood ? 'Laudo Recente' : 'Sem Dados'}</AppText>
              </View>
           </View>

           {/* Seletor de Métrica para o Gráfico */}
           <View style={{ flexDirection: "row", marginBottom: 20, gap: 8 }}>
              {['leucocitos', 'hemoglobina', 'plaquetas'].map((metric) => (
                <TouchableOpacity 
                  key={metric}
                  onPress={() => setSelectedBloodMetric(metric)}
                  style={{ 
                    paddingHorizontal: 12, 
                    paddingVertical: 6, 
                    borderRadius: 12, 
                    backgroundColor: selectedBloodMetric === metric ? tokens.colors.primary : tokens.colors.surface,
                    borderWidth: 1,
                    borderColor: selectedBloodMetric === metric ? tokens.colors.primary : tokens.colors.border
                  }}
                >
                  <AppText size={10} weight="bold" style={{ color: selectedBloodMetric === metric ? 'white' : tokens.colors.text.muted, textTransform: 'capitalize' }}>
                    {metric}
                  </AppText>
                </TouchableOpacity>
              ))}
           </View>

           {bloodCounts.length > 0 ? (
             <View>
               <LineChart
                  data={bloodChartData}
                  width={width - 80}
                  height={140}
                  chartConfig={{
                    backgroundColor: "#fff",
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    color: (opacity = 1) => `rgba(99, 102, 241, ${opacity})`,
                    labelColor: () => tokens.colors.text.muted,
                    propsForDots: { r: "4", strokeWidth: "2", stroke: "white" },
                    strokeWidth: 2,
                  }}
                  withVerticalLines={false}
                  withHorizontalLines={true}
                  withOuterLines={false}
                  style={{ paddingBottom: 0, marginLeft: -20 }}
               />

               {/* Detalhes do Último Exame (Estilo o enviado pela usuária) */}
               {latestBlood && (
                 <View style={{ marginTop: 24, padding: 16, backgroundColor: tokens.colors.background, borderRadius: 16, borderWidth: 1, borderColor: tokens.colors.surface }}>
                    <AppText size={10} weight="bold" color="muted" style={{ textTransform: 'uppercase', marginBottom: 12, letterSpacing: 1 }}>Série Vermelha</AppText>
                    <HemogramRow label="Eritrócitos" value={latestBlood.eritrocitos} min={latestBlood.ref_min_eritrocitos} max={latestBlood.ref_max_eritrocitos} unit="10^6/µL" />
                    <HemogramRow label="Hemoglobina" value={latestBlood.hemoglobina} min={latestBlood.ref_min_hemoglobina} max={latestBlood.ref_max_hemoglobina} unit="g/dL" />
                    <HemogramRow label="Hematócrito" value={latestBlood.hematocrito} min={36} max={46} unit="%" />
                    
                    <AppText size={10} weight="bold" color="muted" style={{ textTransform: 'uppercase', marginTop: 20, marginBottom: 12, letterSpacing: 1 }}>Série Branca</AppText>
                    <HemogramRow label="Leucócitos" value={latestBlood.leucocitos} min={latestBlood.ref_min_leucocitos} max={latestBlood.ref_max_leucocitos} unit="/µL" />
                    <HemogramRow label="Neutrófilos" value={latestBlood.neutrofilos} min={latestBlood.ref_min_neutrofilos} max={latestBlood.ref_max_neutrofilos} unit="/µL" />
                    <HemogramRow label="Linfócitos" value={latestBlood.linfocitos} min={latestBlood.ref_min_linfocitos} max={latestBlood.ref_max_linfocitos} unit="/µL" />
                    <HemogramRow label="Plaquetas" value={latestBlood.plaquetas} min={latestBlood.ref_min_plaquetas} max={latestBlood.ref_max_plaquetas} unit="/µL" />
                 </View>
               )}
             </View>
           ) : (
             <View style={{ height: 100, alignItems: "center", justifyContent: "center" }}>
                <AppText weight="medium" color="muted" style={{ fontStyle: "italic" }}>Ainda não há dados de hemograma. Seus PDFs processados aparecerão aqui.</AppText>
             </View>
           )}
        </AppCard>

        {/* Seção EVOLUÇÃO DO TUMOR (Dinâmico) */}
        <AppCard variant="outline" style={{ marginTop: 40, padding: 24, marginBottom: 100 }}>
           <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                 <Activity size={20} color={tokens.colors.status.error} />
                 <AppText variant="subtitle" weight="bold" style={{ marginLeft: 8 }}>Evolução do Tumor</AppText>
              </View>
              <AppText size={8} weight="bold" style={{ opacity: 0.4, letterSpacing: 1 }}>EIXO Y: MM</AppText>
           </View>

           {tumorMetrics.length > 0 ? (
             <LineChart
                data={tumorChartData}
                width={width - 80}
                height={140}
                chartConfig={{
                  backgroundColor: "#fff",
                  backgroundGradientFrom: "#fff",
                  backgroundGradientTo: "#fff",
                  color: (opacity = 1) => `rgba(239, 68, 68, ${opacity})`,
                  labelColor: () => tokens.colors.text.muted,
                  propsForDots: { r: "4", strokeWidth: "2", stroke: "white" },
                  strokeWidth: 2,
                }}
                withVerticalLines={false}
                withHorizontalLines={true}
                withOuterLines={false}
                style={{ paddingBottom: 0, marginLeft: -20 }}
             />
           ) : (
             <View style={{ height: 80, alignItems: "center", justifyContent: "center" }}>
               <AppText weight="medium" color="muted" style={{ fontStyle: "italic" }}>Sem métricas cadastradas.</AppText>
             </View>
           )}
        </AppCard>
      </View>
    </ScrollView>
  );
}
