import React, { useState, useEffect } from "react";
import { 
  View, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  Alert,
  TextInput,
  Dimensions
} from "react-native";
import { 
  User, 
  Mail, 
  Calendar, 
  FileDown, 
  LogOut, 
  ChevronRight, 
  Settings, 
  ShieldCheck, 
  Edit3, 
  Save, 
  Camera, 
  Weight,
  Activity,
  Award
} from "lucide-react-native";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import { supabase } from "../../src/lib/supabase";
import { tokens } from "../../src/theme/tokens";
import { AppText } from "../../src/components/AppText";
import { AppCard } from "../../src/components/AppCard";
import { AppButton } from "../../src/components/AppButton";

const { width } = Dimensions.get("window");

export default function ProfileScreen() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editWeight, setEditWeight] = useState("");
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, []);

  async function fetchProfile() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("patients")
        .select("*")
        .eq("id", user.id)
        .single();

      if (error) throw error;
      setProfile({ ...data, email: user.email });
      setEditName(data.nome || user.email?.split('@')[0] || "");
      setEditWeight(data.peso?.toString() || "");
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleUpdateProfile() {
    setUpdating(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Não autenticado");

      const { error } = await supabase
        .from("patients")
        .update({
          nome: editName,
          peso: parseFloat(editWeight.replace(",", ".")),
          updated_at: new Date().toISOString()
        })
        .eq("id", user.id);

      if (error) throw error;

      Alert.alert("Sucesso", "Perfil atualizado com sucesso!");
      setIsEditing(false);
      fetchProfile();
    } catch (e: any) {
      Alert.alert("Erro", e.message);
    } finally {
      setUpdating(false);
    }
  }

  async function generatePDF() {
    setExporting(true);
    try {
      const { data: symptoms } = await supabase.from("symptoms_logs").select("*").limit(20);
      const { data: meds } = await supabase.from("medications").select("*").eq("ativo", true);

      const html = `
        <html>
          <head>
            <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, minimum-scale=1.0, user-scalable=no" />
            <style>
              body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; padding: 40px; color: #333; }
              .header { text-align: center; border-bottom: 2px solid ${tokens.colors.primary}; padding-bottom: 20px; margin-bottom: 30px; }
              .section { margin-bottom: 30px; }
              .section-title { font-size: 18px; font-weight: bold; color: ${tokens.colors.primary}; margin-bottom: 10px; border-left: 4px solid ${tokens.colors.primary}; padding-left: 10px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { text-align: left; padding: 12px; border-bottom: 1px solid #eee; }
              th { background-color: #f8fafc; color: #64748b; font-size: 12px; text-transform: uppercase; }
              .footer { margin-top: 50px; font-size: 10px; color: #94a3b8; text-align: center; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Relatório de Tratamento - AppOnco</h1>
              <p>Paciente: ${profile?.nome || 'Usuário'}</p>
              <p>Gerado em: ${new Date().toLocaleDateString('pt-BR')}</p>
            </div>
            <div class="section">
              <div class="section-title">Resumo Clínico</div>
              <p><strong>Diagnóstico:</strong> ${profile?.diagnostico_patologico || 'Não informado'}</p>
              <p><strong>CID:</strong> ${profile?.cid || 'Não informado'}</p>
            </div>
            <div class="footer">Gerado via AppOnco.</div>
          </body>
        </html>
      `;

      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri, { UTI: '.pdf', mimeType: 'application/pdf' });
    } catch (e: any) {
      Alert.alert("Erro", "Falha ao gerar PDF: " + e.message);
    } finally {
      setExporting(false);
    }
  }

  if (loading) return <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: tokens.colors.background }}><ActivityIndicator size="large" color={tokens.colors.primary} /></View>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: tokens.colors.background }} showsVerticalScrollIndicator={false}>
      {/* Header Premium Emerald */}
      <View style={{ paddingHorizontal: 24, paddingTop: 64, paddingBottom: 32, backgroundColor: tokens.colors.surface, alignItems: "center" }}>
        <View style={{ position: "relative", marginBottom: 20 }}>
           <View style={{ width: 120, height: 120, borderRadius: 60, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "white", elevation: 10, shadowColor: tokens.colors.primary, shadowOpacity: 0.2, shadowRadius: 10 }}>
              <User size={64} color={tokens.colors.primary} />
           </View>
           <TouchableOpacity 
             style={{ position: "absolute", bottom: 5, right: 5, backgroundColor: tokens.colors.primary, padding: 8, width: 36, height: 36, borderRadius: 18, borderWidth: 3, borderColor: "white", alignItems: "center", justifyContent: "center" }}
           >
              <Camera size={16} color="white" />
           </TouchableOpacity>
        </View>

        {isEditing ? (
          <TextInput
            style={{ fontSize: 24, fontWeight: "900", color: tokens.colors.text.primary, borderBottomWidth: 2, borderBottomColor: tokens.colors.primary, minWidth: 200, textAlign: "center" }}
            value={editName}
            onChangeText={setEditName}
            autoFocus
          />
        ) : (
          <AppText variant="title" weight="bold">{profile?.nome || "Usuário"}</AppText>
        )}

        <View style={{ flexDirection: "row", marginTop: 12, gap: 8 }}>
           <View style={{ backgroundColor: tokens.colors.primaryLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 }}>
              <AppText size={10} weight="bold" style={{ color: tokens.colors.primaryDark }}>{profile?.cid || "CID-10"}</AppText>
           </View>
           <View style={{ backgroundColor: tokens.colors.secondaryLight, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20 }}>
              <AppText size={10} weight="bold" style={{ color: tokens.colors.secondary }}>PACIENTE HEROI</AppText>
           </View>
        </View>
      </View>

      <View style={{ padding: 24 }}>
        {/* Seção Dados e Edição */}
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
           <AppText size={10} weight="bold" color="muted" style={{ textTransform: "uppercase" }}>Dados Clínicos</AppText>
           <TouchableOpacity 
             onPress={() => isEditing ? handleUpdateProfile() : setIsEditing(true)}
             style={{ flexDirection: "row", alignItems: "center", backgroundColor: isEditing ? tokens.colors.primary : tokens.colors.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12 }}
           >
              {isEditing ? <Save size={14} color="white" /> : <Edit3 size={14} color={tokens.colors.text.muted} />}
              <AppText size={10} weight="bold" style={{ marginLeft: 6, color: isEditing ? "white" : tokens.colors.text.muted }}>{isEditing ? 'SALVAR' : 'EDITAR'}</AppText>
           </TouchableOpacity>
        </View>

        <AppCard variant="outline" padding={24} style={{ marginBottom: 32 }}>
           <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tokens.colors.background, alignItems: "center", justifyContent: "center" }}>
                 <Mail size={20} color={tokens.colors.primary} />
              </View>
              <View style={{ marginLeft: 16 }}>
                 <AppText size={10} weight="bold" color="muted">E-MAIL</AppText>
                 <AppText weight="medium">{profile?.email}</AppText>
              </View>
           </View>

           <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tokens.colors.background, alignItems: "center", justifyContent: "center" }}>
                 <Weight size={20} color={tokens.colors.primary} />
              </View>
              <View style={{ marginLeft: 16, flex: 1 }}>
                 <AppText size={10} weight="bold" color="muted">PESO ATUAL</AppText>
                 {isEditing ? (
                    <TextInput 
                      style={{ fontSize: 16, fontWeight: "600", color: tokens.colors.text.primary, borderBottomWidth: 1, borderBottomColor: tokens.colors.border }}
                      value={editWeight}
                      onChangeText={setEditWeight}
                      keyboardType="numeric"
                    />
                 ) : (
                    <AppText weight="medium">{profile?.peso ? `${profile.peso} kg` : "-- kg"}</AppText>
                 )}
              </View>
           </View>

           <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: tokens.colors.background, alignItems: "center", justifyContent: "center" }}>
                 <ShieldCheck size={20} color={tokens.colors.primary} />
              </View>
              <View style={{ marginLeft: 16, flex: 1 }}>
                 <AppText size={10} weight="bold" color="muted">DIAGNÓSTICO</AppText>
                 <AppText weight="medium" numberOfLines={2}>{profile?.diagnostico_patologico || "Não informado"}</AppText>
              </View>
           </View>
        </AppCard>

        {/* Ações Especiais */}
        <AppText size={10} weight="bold" color="muted" style={{ textTransform: "uppercase", marginBottom: 16 }}>Relatórios e Suporte</AppText>
        
        <TouchableOpacity 
          onPress={generatePDF}
          disabled={exporting}
          style={{ marginBottom: 16 }}
        >
          <AppCard padding={20} style={{ backgroundColor: tokens.colors.primary, borderBottomWidth: 4, borderBottomColor: tokens.colors.primaryDark }}>
             <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ width: 48, height: 48, borderRadius: 12, backgroundColor: "rgba(255,255,255,0.2)", alignItems: "center", justifyContent: "center" }}>
                   <FileDown size={24} color="white" />
                </View>
                <View style={{ marginLeft: 16, flex: 1 }}>
                   <AppText weight="bold" size={16} color="white">Relatório Médico</AppText>
                   <AppText size={12} color="white" style={{ opacity: 0.8 }}>Exportar registro completo em PDF</AppText>
                </View>
                {exporting ? <ActivityIndicator size="small" color="white" /> : <ChevronRight size={20} color="white" />}
             </View>
          </AppCard>
        </TouchableOpacity>

        <TouchableOpacity style={{ marginBottom: 16 }}>
           <AppCard variant="flat" padding={16} style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: tokens.colors.surface, alignItems: "center", justifyContent: "center" }}>
                 <Settings size={20} color={tokens.colors.text.muted} />
              </View>
              <AppText weight="bold" style={{ marginLeft: 12, flex: 1 }}>Configurações do App</AppText>
              <ChevronRight size={18} color={tokens.colors.text.muted} />
           </AppCard>
        </TouchableOpacity>

        <TouchableOpacity 
           onPress={() => supabase.auth.signOut()}
           style={{ marginTop: 20, padding: 16, alignItems: "center", flexDirection: "row", justifyContent: "center", borderStyle: "dashed", borderWidth: 1, borderColor: tokens.colors.status.error, borderRadius: 16 }}
        >
           <LogOut size={18} color={tokens.colors.status.error} />
           <AppText weight="bold" style={{ color: tokens.colors.status.error, marginLeft: 8 }}>SAIR DA CONTA</AppText>
        </TouchableOpacity>

        <View style={{ marginTop: 40, alignItems: "center" }}>
           <Award size={32} color={tokens.colors.primary} opacity={0.3} />
           <AppText variant="caption" color="muted" style={{ marginTop: 8 }}>AppOnco v1.5.0 • Emerald Journey</AppText>
        </View>
      </View>
      <View style={{ height: 100 }} />
    </ScrollView>
  );
}
