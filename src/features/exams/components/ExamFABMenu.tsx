import React from 'react';
import { View, TouchableOpacity, Pressable, StyleSheet } from 'react-native';
import { Camera, Image as ImageIcon, Upload } from 'lucide-react-native';
import { AppText } from '../../../components/AppText';
import { AppButton } from '../../../components/AppButton';
import { tokens } from '../../../theme/tokens';

interface ExamFABMenuProps {
  visible: boolean;
  onClose: () => void;
  onPickCamera: () => void;
  onPickGallery: () => void;
  onPickDocument: () => void;
  isPicking: boolean;
  uploading: boolean;
}

export const ExamFABMenu = ({
  visible,
  onClose,
  onPickCamera,
  onPickGallery,
  onPickDocument,
  isPicking,
  uploading
}: ExamFABMenuProps) => {
  if (!visible) return null;

  return (
    <View style={{ ...StyleSheet.absoluteFillObject, zIndex: 9999 }}>
      <Pressable 
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.6)", justifyContent: "center", alignItems: "center" }}
        onPress={onClose}
      >
        <View style={{ backgroundColor: tokens.colors.background, borderRadius: 24, padding: 24, width: "85%", ...tokens.shadows.lg }}>
          <AppText weight="bold" size={18} style={{ marginBottom: 24, textAlign: "center" }}>Adicionar Documento</AppText>
          
          <View style={{ gap: 12 }}>
            <TouchableOpacity 
              onPress={onPickCamera}
              disabled={isPicking || uploading}
              style={{ 
                flexDirection: "row", 
                alignItems: "center", 
                padding: 18, 
                backgroundColor: tokens.colors.surface, 
                borderRadius: 20, 
                opacity: (isPicking || uploading) ? 0.5 : 1 
              }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center" }}>
                <Camera size={24} color={tokens.colors.primary} />
              </View>
              <AppText weight="bold" size={16} style={{ marginLeft: 16 }}>Usar Câmera</AppText>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={onPickGallery}
              disabled={isPicking || uploading}
              style={{ 
                flexDirection: "row", 
                alignItems: "center", 
                padding: 18, 
                backgroundColor: tokens.colors.surface, 
                borderRadius: 20, 
                opacity: (isPicking || uploading) ? 0.5 : 1 
              }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center" }}>
                <ImageIcon size={24} color={tokens.colors.primary} />
              </View>
              <AppText weight="bold" size={16} style={{ marginLeft: 16 }}>Escolher da Galeria</AppText>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={onPickDocument}
              disabled={isPicking || uploading}
              style={{ 
                flexDirection: "row", 
                alignItems: "center", 
                padding: 18, 
                backgroundColor: tokens.colors.surface, 
                borderRadius: 20, 
                opacity: (isPicking || uploading) ? 0.5 : 1 
              }}
            >
              <View style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: tokens.colors.primaryLight, alignItems: "center", justifyContent: "center" }}>
                <Upload size={24} color={tokens.colors.primary} />
              </View>
              <AppText weight="bold" size={16} style={{ marginLeft: 16 }}>Arquivos e PDFs</AppText>
            </TouchableOpacity>

            <AppButton 
              title="Cancelar" 
              variant="outline" 
              onPress={onClose}
              style={{ marginTop: 12 }}
            />
          </View>
        </View>
      </Pressable>
    </View>
  );
};
