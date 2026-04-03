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
import { Mail, Lock, LogIn, ArrowRight } from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleLogin() {
    if (!email || !password) {
      Alert.alert("Ops!", "Por favor, preencha todos os campos.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      router.replace("/(tabs)");
    } catch (error: any) {
      Alert.alert("Erro no Login", error.message || "Verifique suas credenciais.");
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
        <View className="flex-1 justify-center px-8 pt-20 pb-10">
          {/* Header */}
          <View className="mb-12">
            <View className="w-16 h-16 bg-indigo-600 rounded-2xl items-center justify-center mb-6 shadow-xl shadow-indigo-200">
              <LogIn color="white" size={32} />
            </View>
            <Text className="text-3xl font-bold text-slate-900 mb-2">Bem-vindo(a) ao</Text>
            <Text className="text-4xl font-extrabold text-indigo-600">Onco App</Text>
            <Text className="text-slate-500 mt-4 text-lg">Seu companheiro inteligente na jornada do cuidado.</Text>
          </View>

          {/* Form */}
          <View className="space-y-6">
            <View>
              <Text className="text-slate-700 font-semibold mb-2 ml-1">E-mail</Text>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-indigo-500">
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
              <View className="flex-row justify-between items-center mb-2 ml-1">
                <Text className="text-slate-700 font-semibold">Senha</Text>
                <TouchableOpacity onPress={() => router.push("/forgot-password")}>
                  <Text className="text-indigo-600 font-medium">Esqueceu a senha?</Text>
                </TouchableOpacity>
              </View>
              <View className="flex-row items-center bg-slate-50 border border-slate-200 rounded-2xl px-4 h-16 focus:border-indigo-500">
                <Lock size={20} color="#64748b" />
                <TextInput
                  className="flex-1 ml-3 text-slate-900 text-lg"
                  placeholder="••••••••"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                />
              </View>
            </View>

            <TouchableOpacity 
              className={`mt-10 h-16 rounded-2xl flex-row items-center justify-center shadow-lg shadow-indigo-300 ${loading ? 'bg-indigo-400' : 'bg-indigo-600'}`}
              onPress={handleLogin}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white text-xl font-bold mr-2">Entrar</Text>
                  <ArrowRight color="white" size={20} />
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Footer */}
          <View className="mt-auto pt-10 flex-row justify-center">
            <Text className="text-slate-500 text-lg">Não tem uma conta? </Text>
            <TouchableOpacity onPress={() => router.push("/signup")}>
              <Text className="text-indigo-600 text-lg font-bold">Criar conta</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
