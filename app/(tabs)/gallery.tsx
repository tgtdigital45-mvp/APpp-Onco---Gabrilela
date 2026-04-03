import React, { useState, useEffect } from "react";
import { View, Text, ScrollView, Image, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { Plus, Camera, Grid, Tag, Filter, Trash2 } from "lucide-react-native";
import { supabase } from "../../src/lib/supabase";
import { useRouter, useLocalSearchParams } from "expo-router";

const TAGS = ["Todos", "Cabelo", "Pele", "Cateter", "Exames", "Outros"];

export default function Gallery() {
  const router = useRouter();
  const { capturedImageUri, capturedImageMimeType, capturedImageFileName } = useLocalSearchParams();
  const [photos, setPhotos] = useState<any[]>([]);
  const [selectedTag, setSelectedTag] = useState("Todos");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (capturedImageUri) {
      uploadPhoto(
        capturedImageUri as string, 
        (capturedImageMimeType as string) || 'image/jpeg', 
        (capturedImageFileName as string) || 'camera.jpg'
      );
      // Limpar params
      router.setParams({ capturedImageUri: undefined });
    }
  }, [capturedImageUri]);

  useEffect(() => {
    fetchPhotos();
  }, [selectedTag]);

  async function uploadPhoto(uri: string, mimeType: string, fileName: string) {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Usuário não autenticado");

      const fileExt = fileName.split('.').pop();
      const path = `${user.id}/${Date.now()}.${fileExt}`;

      const formData = new FormData();
      formData.append('file', {
        uri,
        name: fileName,
        type: mimeType,
      } as any);

      const { data, error: uploadError } = await supabase.storage
        .from('gallery')
        .upload(path, formData);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('gallery')
        .getPublicUrl(path);

      const { error } = await supabase
        .from("treatment_gallery")
        .insert({
          user_id: user.id,
          url_imagem: publicUrl,
          data_registro: new Date().toISOString(),
          tags: selectedTag !== "Todos" ? [selectedTag] : ["Geral"]
        });

      if (error) throw error;
      fetchPhotos();
      Alert.alert("Sucesso", "Foto adicionada ao seu diário!");
    } catch (e: any) {
      Alert.alert("Erro no Upload", e.message);
    }
  }

  async function fetchPhotos() {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      let query = supabase
        .from("treatment_gallery")
        .select("*")
        .eq("user_id", user.id)
        .order("data_registro", { ascending: false });

      if (selectedTag !== "Todos") {
        query = query.contains("tags", [selectedTag]);
      }

      const { data, error } = await query;
      if (error) throw error;
      setPhotos(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function handleDeletePhoto(id: string) {
    Alert.alert(
      "Excluir Foto",
      "Deseja remover esta imagem do seu diário visual?",
      [
        { text: "Cancelar", style: "cancel" },
        { 
          text: "Excluir", 
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("treatment_gallery")
                .delete()
                .eq("id", id);
              
              if (error) throw error;
              fetchPhotos();
            } catch (e: any) {
              Alert.alert("Erro", e.message);
            }
          }
        }
      ]
    );
  }

  return (
    <ScrollView className="flex-1 bg-slate-50">
      <View className="p-6 bg-white border-b border-slate-100">
        <View className="flex-row justify-between items-center mb-4">
          <View>
            <Text className="text-2xl font-bold text-slate-900">Diário Visual</Text>
            <Text className="text-slate-500 text-sm">Evolução do tratamento</Text>
          </View>
          <TouchableOpacity 
            onPress={() => router.push("/camera")}
            className="bg-sky-500 w-12 h-12 rounded-full items-center justify-center shadow-lg shadow-sky-200"
          >
            <Camera size={24} color="white" />
          </TouchableOpacity>
        </View>

        {/* Filtro de Tags */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row py-2">
          {TAGS.map((tag) => (
            <TouchableOpacity
              key={tag}
              onPress={() => setSelectedTag(tag)}
              className={`px-4 py-2 rounded-full mr-2 border ${
                selectedTag === tag ? 'bg-sky-500 border-sky-500' : 'bg-white border-slate-200'
              }`}
            >
              <Text className={`text-xs font-bold ${selectedTag === tag ? 'text-white' : 'text-slate-500'}`}>
                {tag}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View className="p-4">
        {loading ? (
          <ActivityIndicator color="#0ea5e9" className="mt-10" />
        ) : photos.length > 0 ? (
          <View className="flex-row flex-wrap justify-between">
            {photos.map((photo) => (
              <TouchableOpacity 
                key={photo.id} 
                className="w-[48%] bg-white rounded-3xl mb-4 shadow-sm border border-slate-100 overflow-hidden"
              >
                <Image 
                  source={{ uri: photo.url_imagem }} 
                  className="w-full aspect-square bg-slate-100"
                />
                <View className="p-3">
                  <Text className="text-slate-900 font-bold text-xs">
                    {new Date(photo.data_registro).toLocaleDateString('pt-BR')}
                  </Text>
                  <View className="flex-row justify-between items-center mt-1">
                    <View className="flex-row flex-wrap flex-1">
                      {photo.tags?.map((t: string) => (
                        <View key={t} className="bg-slate-100 px-1.5 py-0.5 rounded-md mr-1 mt-1">
                          <Text className="text-slate-500 text-[8px] font-bold uppercase">{t}</Text>
                        </View>
                      ))}
                    </View>
                    <TouchableOpacity onPress={() => handleDeletePhoto(photo.id)} className="p-1">
                      <Trash2 size={14} color="#fda4af" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        ) : (
          <View className="items-center mt-20">
            <View className="bg-slate-100 p-8 rounded-full">
              <Plus size={40} color="#cbd5e1" />
            </View>
            <Text className="text-slate-400 mt-4 text-center px-10">
              Nenhuma foto encontrada{selectedTag !== "Todos" ? ` na categoria "${selectedTag}"` : ""}. Comece seu diário visual!
            </Text>
          </View>
        )}
      </View>
      <View className="h-20" />
    </ScrollView>
  );
}
