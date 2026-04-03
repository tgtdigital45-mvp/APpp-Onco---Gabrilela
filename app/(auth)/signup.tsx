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
import { Mail, Lock, User, UserPlus, ArrowLeft } from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";

export default function SignupScreen() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSignup() {
    if (!email || !password || !fullName) {
      Alert.alert("Ops!", "Por favor, preencha todos os campos.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Senha fraca", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      });

      if (error) throw error;
      
      Alert.alert(
        "Conta Criada!", 
        "Enviamos um e-mail de confirmação. Por favor, verifique sua caixa de entrada.",
        [{ text: "OK", onPress: () => router.replace("/login") }]
      );
    } catch (error: any) {
      Alert.alert("Erro no Cadastro", error.message || "Não foi possível criar sua conta.");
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
            <View className="w-16 h-16 bg-emerald-500 rounded-2xl items-center justify-center mb-6 shadow-xl shadow-emerald-100">
              <UserPlus color="white" size={32} />
            </View>
            <Text className="text-3xl font-bold text-slate-900 mb-2">Comece sua jornada</Text>
            <Text className="text-slate-500 text-lg">Crie sua conta no Onco App para organizar seu cuidado.</Text>
          </View>

          {/* Form */}
          <View className="space-y-6">
            <View>
              <Text className="text-slate-700 font-semibold mb-2 ml-1">Nome Completo</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-emerald-500">
                <User size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 text-lg"
                  placeholder="Seu nome"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>
            </View>

            <View className="mt-4">
              <Text className="text-slate-700 font-semibold mb-2 ml-1">E-mail</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-emerald-500">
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

            <View className="mt-4">
              <Text className="text-slate-700 font-semibold mb-2 ml-1">Senha</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-emerald-500">
                <Lock size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 text-lg"
                  placeholder="Mínimo 6 caracteres"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            </View>

            <TouchableOpacity 
              className={`mt-10 h-16 rounded-2xl flex-row items-center justify-center shadow-lg shadow-emerald-100 ${loading ? 'bg-emerald-400' : 'bg-emerald-500'}`}
              onPress={handleSignup}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <Text className="text-white text-xl font-bold">Criar Conta</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="mt-auto pt-10 flex-row justify-center">
            <Text className="text-slate-500 text-lg">Já tem uma conta? </Text>
            <TouchableOpacity onPress={() => router.push("/login")}>
              <Text className="text-emerald-600 text-lg font-bold">Acesse aqui</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
