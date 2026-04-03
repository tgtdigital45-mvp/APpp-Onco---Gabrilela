import React, { useState, useRef } from "react";
import { 
  View, 
  TouchableOpacity, 
  StyleSheet, 
  Dimensions, 
  SafeAreaView, 
  ActivityIndicator,
  Alert,
  Image,
  StatusBar
} from "react-native";
import { CameraView, useCameraPermissions, CameraCapturedPicture } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { 
  X, 
  Zap, 
  ZapOff, 
  RefreshCcw, 
  Image as ImageIcon,
  Check,
  RotateCcw
} from "lucide-react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { tokens } from "../src/theme/tokens";
import { AppText } from "../src/components/AppText";

const { width, height } = Dimensions.get("window");

export default function CameraScreen() {
  const router = useRouter();
  const { origin } = useLocalSearchParams();
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState<"back" | "front">("back");
  const [flash, setFlash] = useState<"on" | "off">("off");
  const [isCapturing, setIsCapturing] = useState(false);
  const [photo, setPhoto] = useState<CameraCapturedPicture | null>(null);
  const cameraRef = useRef<CameraView>(null);

  if (!permission) return <View />;
  if (!permission.granted) {
    return (
      <View style={styles.container}>
        <AppText align="center" color="white" style={{ padding: 40 }}>
          Precisamos de acesso à câmera para continuar.
        </AppText>
        <TouchableOpacity 
          onPress={requestPermission}
          style={{ backgroundColor: tokens.colors.primary, padding: 16, borderRadius: 12 }}
        >
          <AppText weight="bold" color="white">Conceder Permissão</AppText>
        </TouchableOpacity>
      </View>
    );
  }

  const toggleFacing = () => setFacing(prev => prev === "back" ? "front" : "back");
  const toggleFlash = () => setFlash(prev => prev === "on" ? "off" : "on");

  const takePicture = async () => {
    if (cameraRef.current && !isCapturing) {
      setIsCapturing(true);
      try {
        const result = await cameraRef.current.takePictureAsync({
          quality: 0.7,
          base64: false,
          exif: false,
        });
        if (result) setPhoto(result);
      } catch (e) {
        Alert.alert("Erro", "Falha ao capturar foto.");
      } finally {
        setIsCapturing(false);
      }
    }
  };

  const handlePickGallery = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: false,
      quality: 0.7,
    });

    if (!result.canceled) {
      // Retornar para a tela de origem (Exames ou Galeria)
      router.replace({
        pathname: origin === "exams" ? "/exams" : "/gallery",
        params: { 
          capturedImageUri: result.assets[0].uri,
          capturedImageMimeType: result.assets[0].mimeType || "image/jpeg",
          capturedImageFileName: result.assets[0].fileName || "gallery_photo.jpg"
        }
      });
    }
  };

  const confirmPhoto = () => {
    if (photo) {
      router.replace({
        pathname: origin === "exams" ? "/exams" : "/gallery",
        params: { 
          capturedImageUri: photo.uri,
          capturedImageMimeType: "image/jpeg",
          capturedImageFileName: "camera_photo.jpg"
        }
      });
    }
  };

  if (photo) {
    return (
      <View style={styles.container}>
        <StatusBar barStyle="light-content" translucent />
        <Image source={{ uri: photo.uri }} style={styles.preview} />
        
        <SafeAreaView style={styles.reviewOverlay}>
          <TouchableOpacity 
            onPress={() => setPhoto(null)}
            style={styles.reviewButton}
          >
            <View style={[styles.reviewIconCircle, { backgroundColor: "rgba(255,255,255,0.2)" }]}>
               <RotateCcw size={28} color="white" />
            </View>
            <AppText weight="bold" color="white" style={{ marginTop: 8 }}>Repetir</AppText>
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={confirmPhoto}
            style={styles.reviewButton}
          >
            <View style={[styles.reviewIconCircle, { backgroundColor: tokens.colors.primary }]}>
               <Check size={32} color="white" />
            </View>
            <AppText weight="bold" color="white" style={{ marginTop: 8 }}>Confirmar</AppText>
          </TouchableOpacity>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" translucent />
      <CameraView 
        ref={cameraRef}
        style={styles.camera} 
        facing={facing}
        enableTorch={flash === "on"}
      >
        <SafeAreaView style={styles.topBar}>
          <TouchableOpacity onPress={() => router.back()} style={styles.iconButton}>
            <X size={28} color="white" />
          </TouchableOpacity>

          <TouchableOpacity onPress={toggleFlash} style={styles.iconButton}>
            {flash === "on" ? <Zap size={28} color="#fbbf24" /> : <ZapOff size={28} color="white" />}
          </TouchableOpacity>
        </SafeAreaView>

        <View style={styles.bottomArea}>
          {/* Label Estilo WhatsApp */}
          <View style={styles.photoLabelContainer}>
             <AppText weight="bold" color="white" style={{ letterSpacing: 2, fontSize: 13, textTransform: "uppercase" }}>FOTO</AppText>
             <View style={styles.labelIndicator} />
          </View>

          <View style={styles.controlsRow}>
            <TouchableOpacity onPress={handlePickGallery} style={styles.sideButton}>
              <View style={styles.iconCircleSmall}>
                <ImageIcon size={24} color="white" />
              </View>
            </TouchableOpacity>

            <TouchableOpacity 
              onPress={takePicture} 
              style={styles.captureButtonOuter}
              activeOpacity={0.7}
            >
              <View style={styles.captureButtonInner}>
                {isCapturing && <ActivityIndicator color={tokens.colors.primary} />}
              </View>
            </TouchableOpacity>

            <TouchableOpacity onPress={toggleFacing} style={styles.sideButton}>
               <View style={styles.iconCircleSmall}>
                  <RefreshCcw size={24} color="white" />
               </View>
            </TouchableOpacity>
          </View>
        </View>
      </CameraView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "black",
  },
  camera: {
    flex: 1,
    justifyContent: "space-between",
  },
  preview: {
    flex: 1,
    resizeMode: "cover",
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 40,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0,0,0,0.3)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomArea: {
    paddingBottom: 40,
    alignItems: "center",
  },
  photoLabelContainer: {
    alignItems: "center",
    marginBottom: 24,
  },
  labelIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: tokens.colors.primary,
    marginTop: 4,
  },
  controlsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    paddingHorizontal: 20,
  },
  captureButtonOuter: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 4,
    borderColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  captureButtonInner: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "white",
    alignItems: "center",
    justifyContent: "center",
  },
  sideButton: {
    width: 60,
    alignItems: "center",
    justifyContent: "center",
  },
  iconCircleSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  reviewOverlay: {
    position: "absolute",
    bottom: 60,
    flexDirection: "row",
    justifyContent: "space-around",
    width: "100%",
  },
  reviewButton: {
    alignItems: "center",
  },
  reviewIconCircle: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    ...tokens.shadows.md,
  }
});
