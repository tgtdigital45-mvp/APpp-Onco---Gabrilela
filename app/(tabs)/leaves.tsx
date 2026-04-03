import { View, Text, ScrollView } from "react-native";
import { Calendar, Clock, AlertTriangle } from "lucide-react-native";

export default function Leaves() {
  return (
    <ScrollView className="flex-1 bg-white p-4">
      <View className="mb-6">
        <Text className="text-xl font-bold text-slate-900">Licenças e Afastamentos</Text>
        <Text className="text-slate-500 text-sm">Controle de datas e períodos de repouso</Text>
      </View>

      {/* Card de Status de Licença Atual */}
      <View className="bg-sky-50 border border-sky-100 rounded-2xl p-5 mb-6 shadow-sm">
        <View className="flex-row items-center justify-between mb-4">
          <View className="bg-sky-500 p-2 rounded-lg">
            <Calendar size={20} color="white" />
          </View>
          <Text className="text-sky-700 font-bold bg-sky-200 px-3 py-1 rounded-full text-xs">Ativo</Text>
        </View>
        <Text className="text-slate-500 text-sm">Próximo retorno previsto em:</Text>
        <Text className="text-4xl font-bold text-sky-900 my-2">07 de Abr</Text>
        <View className="flex-row items-center border-t border-sky-200 pt-4 mt-2">
          <Clock size={16} color="#0369a1" />
          <Text className="ml-2 text-sky-800 text-sm font-semibold">Faltam 5 dias</Text>
        </View>
      </View>

      {/* Histórico */}
      <Text className="text-lg font-bold mb-3 text-slate-800">Histórico Recente</Text>
      <View className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex-row items-center justify-between">
        <View>
          <Text className="font-semibold text-slate-800">Afastamento Pós-Cirúrgico</Text>
          <Text className="text-slate-500 text-xs text-uppercase">JAN 2026 • 15 DIAS</Text>
        </View>
        <View className="bg-slate-200 px-3 py-1 rounded-full">
          <Text className="text-slate-600 text-xs font-bold">Concluído</Text>
        </View>
      </View>
    </ScrollView>
  );
}
