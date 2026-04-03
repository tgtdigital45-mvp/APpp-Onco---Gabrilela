import React, { useState } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  ActivityIndicator,
  Alert
} from "react-native";
import { Stack, useRouter } from "expo-router";
import { Mail, KeyRound, ArrowLeft } from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleResetPassword() {
    if (!email) {
      Alert.alert("Ops!", "Por favor, informe seu e-mail.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'apponco://reset-password',
      });

      if (error) throw error;
      
      Alert.alert(
        "Link Enviado!", 
        "Se o e-mail estiver cadastrado, você receberá um link de recuperação em breve.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error: any) {
      Alert.alert("Erro", error.message || "Não foi possível processar seu pedido.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-white"
    >
      <Stack.Screen options={{ headerShown: false }} />
      
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 px-8 pt-10 pb-10">
          {/* Back Button */}
          <TouchableOpacity 
            onPress={() => router.back()}
            className="w-10 h-10 items-center justify-center rounded-full bg-slate-50 mb-8"
          >
            <ArrowLeft size={24} color="#64748b" />
          </TouchableOpacity>

          {/* Header */}
          <View className="mb-10">
            <View className="w-16 h-16 bg-amber-500 rounded-2xl items-center justify-center mb-6 shadow-xl shadow-amber-100">
              <KeyRound color="white" size={32} />
            </View>
            <Text className="text-3xl font-bold text-slate-900 mb-2">Recuperar acesso</Text>
            <Text className="text-slate-500 text-lg">Esqueceu sua senha? Sem problemas. Enviaremos um link de redefinição para seu e-mail.</Text>
          </View>

          {/* Form */}
          <View className="space-y-6">
            <View>
              <Text className="text-slate-700 font-semibold mb-2 ml-1">E-mail de cadastro</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-amber-500">
                <Mail size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 text-lg"
                  placeholder="seu@email.com"
                  value={email}
                  onChangeText={setEmail}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            </View>

            <TouchableOpacity 
              className={`mt-10 h-16 rounded-2xl flex-row items-center justify-center shadow-lg shadow-amber-100 ${loading ? 'bg-amber-400' : 'bg-amber-500'}`}
              onPress={handleResetPassword}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-xl font-bold">Enviar Link</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
