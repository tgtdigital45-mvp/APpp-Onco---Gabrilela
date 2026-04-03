import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Modal,
  TextInput,
  StyleSheet,
  Pressable,
  Platform
} from "react-native";
import { supabase } from "../../src/lib/supabase";
import {
  Calendar as CalendarIcon,
  Plus,
  Trash2,
  CheckCircle2,
  Clock,
  MapPin,
  X,
  Zap,
  FileText,
  ChevronRight,
  Info,
  CalendarDays
} from "lucide-react-native";
import { useRouter } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";
import { AppCard } from "../../src/components/AppCard";
import { AppButton } from "../../src/components/AppButton";

// Importações de Calendário e Notificações
import { Calendar, LocaleConfig } from "react-native-calendars";
import * as Notifications from "expo-notifications";

// Configuração de Localidade (PT-BR)
LocaleConfig.locales['pt-br'] = {
  monthNames: ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'],
  monthNamesShort: ['Jan.','Fev.','Mar.','Abr.','Mai.','Jun.','Jul.','Ago.','Set.','Out.','Nov.','Dez.'],
  dayNames: ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'],
  dayNamesShort: ['DOM','SEG','TER','QUA','QUI','SEX','SÁB'],
  today: 'Hoje'
};
LocaleConfig.defaultLocale = 'pt-br';

// Configuração de display de notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

type AppointmentType = 'Exame' | 'Quimioterapia' | 'Consulta' | 'Outro';

interface Appointment {
  id: string;
  user_id: string;
  tipo: AppointmentType;
  titulo: string;
  data: string;
  horario: string;
  local: string;
  concluido: boolean;
  created_at: string;
}

export default function AgendaScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  
  // Calendário e Filtro
  const [selectedDate, setSelectedDate] = useState<string>(""); // YYYY-MM-DD
  const [markedDates, setMarkedDates] = useState<any>({});

  // States para novo agendamento
  const [newTitle, setNewTitle] = useState("");
  const [newType, setNewType] = useState<AppointmentType>("Exame");
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]); // Default hoje
  const [newTime, setNewTime] = useState(""); // Formato HH:mm
  const [newLocation, setNewLocation] = useState("");

  // Solicitar permissões de notificação
  useEffect(() => {
    (async () => {
      const { status } = await Notifications.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log("Permissão de notificação negada.");
      }
    })();
  }, []);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("appointments")
        .select("*")
        .eq("user_id", user.id)
        .order("data", { ascending: true })
        .order("horario", { ascending: true });

      if (error) throw error;
      
      const appts = data || [];
      setAppointments(appts);

      // Gerar marcações para o calendário
      const marks: any = {};
      appts.forEach((a: Appointment) => {
        if (!marks[a.data]) {
          marks[a.data] = { marked: true, dots: [] };
        }
        
        // Cores baseadas no tipo
        const dotColor = a.tipo === 'Quimioterapia' ? tokens.colors.status.error : 
                         a.tipo === 'Exame' ? tokens.colors.primary : 
                         tokens.colors.status.warning;
        
        marks[a.data].dots.push({ key: a.id, color: dotColor });
      });

      // Adicionar marcação de seleção se houver
      if (selectedDate) {
        marks[selectedDate] = { 
          ...marks[selectedDate], 
          selected: true, 
          selectedColor: tokens.colors.primaryLight,
          selectedTextColor: tokens.colors.primaryDark
        };
      }

      setMarkedDates(marks);

    } catch (e: any) {
      Alert.alert("Erro ao carregar agenda", e.message);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useFocusEffect(
    useCallback(() => {
      fetchAppointments();
    }, [fetchAppointments])
  );

  async function scheduleNotification(apptTitle: string, apptType: string, date: string, time: string) {
    if (!time) return; // Só agendar se tiver horário

    try {
      const [year, month, day] = date.split('-').map(Number);
      const [hour, minute] = time.split(':').map(Number);
      
      const triggerDate = new Date(year, month - 1, day, hour, minute);
      
      // Alerta para daqui a exatamente agora ou no futuro
      if (triggerDate > new Date()) {
        // Alerta 1 hora antes (opcional, vamos fazer 15 min antes e na hora por default)
        const fifteenMinBefore = new Date(triggerDate.getTime() - 15 * 60 * 1000);
        
        if (fifteenMinBefore > new Date()) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: `🔔 Próximo compromisso: ${apptType}`,
              body: `Em 15 minutos: ${apptTitle}. Prepare seus documentos.`,
              sound: 'default',
            },
            trigger: fifteenMinBefore,
          });
        }

        await Notifications.scheduleNotificationAsync({
          content: {
            title: `🏥 Hora do compromisso: ${apptType}`,
            body: `Está na hora de: ${apptTitle}.`,
            sound: 'default',
            priority: Notifications.AndroidImportance.HIGH,
          },
          trigger: triggerDate,
        });
      }
    } catch (error) {
      console.error("Erro ao agendar notificação:", error);
    }
  }

  async function handleAddAppointment() {
    if (!newTitle || !newDate) {
      Alert.alert("Campos obrigatórios", "Por favor, preencha o título e a data.");
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { error } = await supabase
        .from("appointments")
        .insert([{
          user_id: user.id,
          titulo: newTitle,
          tipo: newType,
          data: newDate,
          horario: newTime,
          local: newLocation,
          concluido: false
        }]);

      if (error) throw error;

      // Agendar Notificação/Alarme
      await scheduleNotification(newTitle, newType, newDate, newTime);

      Alert.alert("Sucesso", "Agendamento realizado com alerta programado!");
      setIsModalVisible(false);
      resetForm();
      fetchAppointments();
    } catch (e: any) {
      Alert.alert("Erro ao agendar", e.message);
    }
  }

  async function toggleComplete(id: string, currentStatus: boolean) {
    try {
      const { error } = await supabase
        .from("appointments")
        .update({ concluido: !currentStatus })
        .eq("id", id);

      if (error) throw error;
      fetchAppointments();
    } catch (e: any) {
      Alert.alert("Erro ao atualizar", e.message);
    }
  }

  async function handleDelete(id: string) {
    Alert.alert(
      "Excluir Agendamento",
      "Tem certeza que deseja remover este item da sua agenda?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive", 
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("appointments")
                .delete()
                .eq("id", id);
              if (error) throw error;
              fetchAppointments();
            } catch (e: any) {
              Alert.alert("Erro ao excluir", e.message);
            }
          }
        }
      ]
    );
  }

  function resetForm() {
    setNewTitle("");
    setNewType("Exame");
    setNewDate(new Date().toISOString().split('T')[0]);
    setNewTime("");
    setNewLocation("");
  }

  function getIconByType(type: AppointmentType) {
    switch (type) {
      case 'Quimioterapia': return <Zap size={20} color={tokens.colors.status.error} />;
      case 'Exame': return <FileText size={20} color={tokens.colors.primary} />;
      case 'Consulta': return <CalendarIcon size={20} color={tokens.colors.status.warning} />;
      default: return <Info size={20} color={tokens.colors.text.muted} />;
    }
  }

  function getBgColorByType(type: AppointmentType) {
    switch (type) {
      case 'Quimioterapia': return "#fff1f2";
      case 'Exame': return "#f0fdf4";
      case 'Consulta': return "#fffbeb";
      default: return tokens.colors.surface;
    }
  }

  // Filtrar compromissos com base na data selecionada
  const filteredAppointments = selectedDate 
    ? appointments.filter(a => a.data === selectedDate)
    : appointments;

  if (loading && appointments.length === 0) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: tokens.colors.background }}>
        <ActivityIndicator color={tokens.colors.primary} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: tokens.colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: 100 }} stickyHeaderIndices={[1]}>
        {/* Header Customizado */}
        <View style={{ padding: 24, paddingTop: 60, backgroundColor: tokens.colors.background }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
            <View>
              <AppText variant="label" color="muted">Meus Próximos Passos</AppText>
              <AppText variant="title" weight="bold">Agenda Médica</AppText>
            </View>
            <TouchableOpacity 
              onPress={() => setIsModalVisible(true)}
              style={{ backgroundColor: tokens.colors.primary, padding: 12, borderRadius: 16, ...tokens.shadows.md }}
            >
              <Plus size={24} color="white" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Calendário Interativo */}
        <View style={{ backgroundColor: tokens.colors.background, paddingBottom: 8 }}>
            <Calendar
              markingType={'multi-dot'}
              markedDates={markedDates}
              onDayPress={(day: any) => setSelectedDate(day.dateString === selectedDate ? "" : day.dateString)}
              theme={{
                backgroundColor: tokens.colors.background,
                calendarBackground: tokens.colors.background,
                textSectionTitleColor: tokens.colors.text.muted,
                selectedDayBackgroundColor: tokens.colors.primary,
                selectedDayTextColor: '#ffffff',
                todayTextColor: tokens.colors.primary,
                dayTextColor: tokens.colors.text.primary,
                textDisabledColor: tokens.colors.border,
                dotColor: tokens.colors.primary,
                selectedDotColor: '#ffffff',
                arrowColor: tokens.colors.primary,
                disabledArrowColor: tokens.colors.border,
                monthTextColor: tokens.colors.text.primary,
                indicatorColor: tokens.colors.primary,
                textDayFontWeight: '600',
                textMonthFontWeight: 'bold',
                textDayHeaderFontWeight: 'bold',
                textDayFontSize: 14,
                textMonthFontSize: 16,
                textDayHeaderFontSize: 12
              }}
              style={{ marginHorizontal: 24, borderRadius: 24, paddingBottom: 16, borderBottomWidth: 1, borderBottomColor: tokens.colors.border }}
            />
        </View>

        <View style={{ paddingHorizontal: 24, marginTop: 16 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <AppText weight="bold" size={18}>
              {selectedDate ? `Eventos em ${selectedDate.split('-').reverse().join('/')}` : 'Próximos Agendamentos'}
            </AppText>
            {selectedDate && (
              <TouchableOpacity onPress={() => setSelectedDate("")}>
                <AppText size={12} color="primary" weight="bold">Ver Todos</AppText>
              </TouchableOpacity>
            )}
          </View>

          {filteredAppointments.length > 0 ? (
            filteredAppointments.map((item) => (
              <AppCard 
                key={item.id} 
                variant="elevated" 
                padding={0} 
                style={{ 
                  marginBottom: 16, 
                  opacity: item.concluido ? 0.6 : 1,
                  borderLeftWidth: 4,
                  borderLeftColor: item.tipo === 'Quimioterapia' ? tokens.colors.status.error : tokens.colors.primary
                }}
              >
                <TouchableOpacity 
                  onLongPress={() => handleDelete(item.id)}
                  onPress={() => toggleComplete(item.id, item.concluido)}
                  style={{ padding: 16, flexDirection: "row", alignItems: "center" }}
                >
                  <View style={{ 
                    width: 48, 
                    height: 48, 
                    borderRadius: 14, 
                    backgroundColor: getBgColorByType(item.tipo), 
                    alignItems: "center", 
                    justifyContent: "center",
                    marginRight: 16 
                  }}>
                    {getIconByType(item.tipo)}
                  </View>
                  
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                       <AppText size={10} weight="bold" style={{ color: tokens.colors.text.muted, textTransform: "uppercase" }}>{item.tipo}</AppText>
                       {item.concluido && (
                         <View style={{ backgroundColor: tokens.colors.status.success, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4, marginLeft: 8 }}>
                           <AppText size={8} weight="bold" color="white">CONCLUÍDO</AppText>
                         </View>
                       )}
                    </View>
                    <AppText weight="bold" size={16} style={{ marginTop: 2, textDecorationLine: item.concluido ? 'line-through' : 'none' }}>{item.titulo}</AppText>
                    
                    <View style={{ flexDirection: "row", marginTop: 8, alignItems: "center" }}>
                      <View style={{ flexDirection: "row", alignItems: "center", marginRight: 16 }}>
                        <Clock size={12} color={tokens.colors.text.muted} style={{ marginRight: 4 }} />
                        <AppText size={12} color="muted">{item.data.split('-').reverse().join('/')} {item.horario ? `às ${item.horario}` : ''}</AppText>
                      </View>
                      {item.local && (
                        <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                          <MapPin size={12} color={tokens.colors.text.muted} style={{ marginRight: 4 }} />
                          <AppText size={12} color="muted" numberOfLines={1}>{item.local}</AppText>
                        </View>
                      )}
                    </View>
                  </View>

                  <View style={{ marginLeft: 8 }}>
                    <View style={{ 
                       width: 24, 
                       height: 24, 
                       borderRadius: 12, 
                       borderWidth: 2, 
                       borderColor: item.concluido ? tokens.colors.status.success : tokens.colors.border,
                       backgroundColor: item.concluido ? tokens.colors.status.success : "transparent",
                       alignItems: "center",
                       justifyContent: "center"
                    }}>
                      {item.concluido && <CheckCircle2 size={14} color="white" />}
                    </View>
                  </View>
                </TouchableOpacity>
              </AppCard>
            ))
          ) : (
            <View style={{ marginTop: 40, alignItems: "center" }}>
              <View style={{ width: 80, height: 80, backgroundColor: tokens.colors.surface, borderRadius: 40, alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                <CalendarDays size={32} color={tokens.colors.text.muted} />
              </View>
              <AppText weight="bold" size={18}>Sem eventos{selectedDate ? ' nesta data' : ''}</AppText>
              <AppText align="center" color="muted" style={{ paddingHorizontal: 40, marginTop: 8 }}>
                Use o botão "+" acima para marcar seus próximos exames ou sessões de quimioterapia.
              </AppText>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Modal de Novo Agendamento */}
      <Modal visible={isModalVisible} animationType="slide" transparent>
        <Pressable 
          style={{ flex: 1, backgroundColor: "rgba(15,23,42,0.6)", justifyContent: "flex-end" }}
          onPress={() => setIsModalVisible(false)}
        >
          <Pressable 
            onPress={(e) => e.stopPropagation()}
            style={{ 
              backgroundColor: "white", 
              borderTopLeftRadius: 32, 
              borderTopRightRadius: 32, 
              padding: 24,
              paddingBottom: 40,
              minHeight: 500
            }}
          >
            <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
              <AppText variant="subtitle" weight="bold">Novo Agendamento</AppText>
              <TouchableOpacity onPress={() => setIsModalVisible(false)}>
                <X size={24} color={tokens.colors.text.muted} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              <AppText variant="label" style={{ marginBottom: 8 }}>Título do Compromisso</AppText>
              <TextInput 
                placeholder="Ex: Ressonância Magnética"
                value={newTitle}
                onChangeText={setNewTitle}
                style={styles.input}
              />

              <AppText variant="label" style={{ marginTop: 16, marginBottom: 12 }}>Tipo</AppText>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
                {['Exame', 'Quimioterapia', 'Consulta', 'Outro'].map((t) => (
                  <TouchableOpacity 
                    key={t}
                    onPress={() => setNewType(t as AppointmentType)}
                    style={{ 
                      paddingHorizontal: 12, 
                      paddingVertical: 8, 
                      borderRadius: 12, 
                      borderWidth: 1,
                      borderColor: newType === t ? tokens.colors.primary : tokens.colors.border,
                      backgroundColor: newType === t ? tokens.colors.primaryLight : "transparent"
                    }}
                  >
                    <AppText size={12} weight="bold" style={{ color: newType === t ? tokens.colors.primary : tokens.colors.text.muted }}>{t}</AppText>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginTop: 16 }}>
                <View style={{ flex: 1 }}>
                  <AppText variant="label" style={{ marginBottom: 8 }}>Data (AAAA-MM-DD)</AppText>
                  <TextInput 
                    placeholder="2026-04-15"
                    value={newDate}
                    onChangeText={setNewDate}
                    style={styles.input}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <AppText variant="label" style={{ marginBottom: 8 }}>Horário (HH:MM)</AppText>
                  <TextInput 
                    placeholder="14:30"
                    value={newTime}
                    onChangeText={setNewTime}
                    style={styles.input}
                  />
                </View>
              </View>

              <AppText variant="label" style={{ marginTop: 16, marginBottom: 8 }}>Local / Clínica (Opcional)</AppText>
              <TextInput 
                placeholder="Ex: Hospital Emerald"
                value={newLocation}
                onChangeText={setNewLocation}
                style={styles.input}
              />

              <AppButton 
                title="Salvar na Agenda"
                onPress={handleAddAppointment}
                style={{ marginTop: 32 }}
              />
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: tokens.colors.surface,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: tokens.colors.border,
    fontSize: 14,
    color: tokens.colors.text.primary,
  }
});
