import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  TextInput, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform
} from "react-native";
import { HelpCircle, Plus, Send, CheckCircle2, Circle, Trash2, MessageSquare } from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";

export default function QuestionsScreen() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetchQuestions();
  }, []);

  async function fetchQuestions() {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .from("consultation_questions")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;
      setQuestions(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setFetching(false);
    }
  }

  async function handleAddQuestion() {
    if (!newQuestion.trim()) return;

    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const { error } = await supabase.from("consultation_questions").insert({
        user_id: user.id,
        question: newQuestion.trim(),
        is_answered: false
      });

      if (error) throw error;

      setNewQuestion("");
      fetchQuestions();
    } catch (e: any) {
      Alert.alert("Erro", e.message);
    } finally {
      setLoading(false);
    }
  }

  async function toggleAnswered(id: string, currentStatus: boolean) {
    try {
      const { error } = await supabase
        .from("consultation_questions")
        .update({ is_answered: !currentStatus })
        .eq("id", id);

      if (error) throw error;
      fetchQuestions();
    } catch (e) {
      console.error(e);
    }
  }

  async function updateAnswer(id: string, answer: string) {
    try {
      const { error } = await supabase
        .from("consultation_questions")
        .update({ answer, is_answered: true })
        .eq("id", id);

      if (error) throw error;
      fetchQuestions();
    } catch (e) {
      console.error(e);
    }
  }

  async function deleteQuestion(id: string) {
    Alert.alert("Excluir", "Deseja remover esta pergunta?", [
      { text: "Cancelar" },
      { 
        text: "Excluir", 
        onPress: async () => {
          await supabase.from("consultation_questions").delete().eq("id", id);
          fetchQuestions();
        }
      }
    ]);
  }

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1 bg-slate-50"
      keyboardVerticalOffset={100}
    >
      <ScrollView className="flex-1 p-6">
        <View className="mb-6">
          <Text className="text-2xl font-bold text-slate-900">Bloco de Perguntas</Text>
          <Text className="text-slate-500 text-sm">Anote suas dúvidas para a próxima consulta</Text>
        </View>

        {/* Input de Nova Pergunta */}
        <View className="bg-white p-4 rounded-3xl shadow-sm mb-8 border border-slate-100 flex-row items-center">
          <TextInput
            placeholder="Qual sua dúvida?"
            className="flex-1 text-slate-900 mr-2"
            value={newQuestion}
            onChangeText={setNewQuestion}
            multiline
          />
          <TouchableOpacity 
            onPress={handleAddQuestion}
            disabled={loading || !newQuestion.trim()}
            className={`w-10 h-10 rounded-full items-center justify-center ${newQuestion.trim() ? 'bg-sky-500' : 'bg-slate-100'}`}
          >
            {loading ? <ActivityIndicator size="small" color="white" /> : <Plus size={20} color={newQuestion.trim() ? "white" : "#cbd5e1"} />}
          </TouchableOpacity>
        </View>

        {/* Lista de Perguntas */}
        {fetching ? (
          <ActivityIndicator color="#0ea5e9" className="mt-10" />
        ) : questions.length > 0 ? (
          questions.map((q) => (
            <View key={q.id} className="bg-white rounded-3xl p-5 mb-4 shadow-sm border border-slate-100">
              <View className="flex-row items-start justify-between mb-3">
                <TouchableOpacity 
                  onPress={() => toggleAnswered(q.id, q.is_answered)}
                  className="flex-1 flex-row items-start mr-2"
                >
                  <View className="mt-1">
                    {q.is_answered ? (
                      <CheckCircle2 size={22} color="#10b981" />
                    ) : (
                      <Circle size={22} color="#cbd5e1" />
                    )}
                  </View>
                  <Text className={`ml-3 text-lg font-medium flex-1 ${q.is_answered ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                    {q.question}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => deleteQuestion(q.id)} className="p-1">
                  <Trash2 size={18} color="#ef4444" opacity={0.6} />
                </TouchableOpacity>
              </View>

              {/* Seção de Resposta */}
              <View className="mt-2 bg-slate-50 rounded-2xl p-3 border border-slate-100">
                <View className="flex-row items-center mb-2">
                  <MessageSquare size={14} color="#64748b" />
                  <Text className="text-slate-500 text-[10px] font-bold uppercase ml-1 tracking-wider">Resposta do Médico</Text>
                </View>
                <TextInput
                  placeholder="Toque para anotar a resposta..."
                  className="text-slate-700 text-sm italic"
                  value={q.answer || ""}
                  onChangeText={(text) => {
                    const updatedQuestions = questions.map(item => 
                      item.id === q.id ? { ...item, answer: text } : item
                    );
                    setQuestions(updatedQuestions);
                  }}
                  onBlur={() => {
                    updateAnswer(q.id, q.answer || "");
                  }}
                  multiline
                />
              </View>
            </View>
          ))
        ) : (
          <View className="items-center mt-10">
            <View className="bg-sky-50 p-6 rounded-full mb-4">
              <HelpCircle size={40} color="#0ea5e9" />
            </View>
            <Text className="text-slate-400 text-center px-10">Nenhuma dúvida anotada. Comece a registrar o que você quer perguntar ao seu oncologista.</Text>
          </View>
        )}
        
        <View className="h-20" />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
