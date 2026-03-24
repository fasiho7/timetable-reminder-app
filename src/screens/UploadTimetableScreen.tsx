import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";

import { Screen } from "../components/Screen";
import { theme } from "../constants/theme";
import { useAuth } from "../context/AuthContext";
import { storage } from "../firebase/config";
import { api } from "../lib/api";
import { ClassItem, WeeklySchedule } from "../types";

interface UploadResponse {
  rawText: string;
  weeklySchedule: WeeklySchedule;
  flatClasses: ClassItem[];
}

export function UploadTimetableScreen() {
  const { user } = useAuth();
  const [previewUri, setPreviewUri] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<UploadResponse | null>(null);

  async function handlePickImage() {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (!permission.granted) {
      Alert.alert("Permission required", "Photo library access is required to upload a timetable image.");
      return;
    }

    const pickerResult = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
      allowsEditing: false
    });

    if (pickerResult.canceled || !pickerResult.assets.length || !user) {
      return;
    }

    const asset = pickerResult.assets[0];
    setPreviewUri(asset.uri);
    setSubmitting(true);
    setResult(null);

    try {
      const imageResponse = await fetch(asset.uri);
      const blob = await imageResponse.blob();
      const imageRef = ref(storage, `timetables/${user.uid}/${Date.now()}-${asset.fileName ?? "timetable"}.jpg`);

      await uploadBytes(imageRef, blob, {
        contentType: asset.mimeType ?? "image/jpeg"
      });

      const imageUrl = await getDownloadURL(imageRef);
      const formData = new FormData();
      const imageFile: any = {
        uri: asset.uri,
        name: asset.fileName ?? `timetable-${Date.now()}.jpg`,
        type: asset.mimeType ?? "image/jpeg"
      };

      formData.append("image", imageFile);
      formData.append("imageUrl", imageUrl);
      formData.append("timezone", Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");

      const authToken = await user.getIdToken();
      const response = await api.post<UploadResponse>("/api/ocr/timetable", formData, {
        headers: {
          Authorization: `Bearer ${authToken}`,
          "Content-Type": "multipart/form-data"
        }
      });

      setResult(response.data);
      Alert.alert("Timetable uploaded", "Your schedule has been parsed and saved to Firestore.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to process timetable.";
      Alert.alert("Upload failed", message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen scroll>
      <View style={styles.header}>
        <Text style={styles.title}>Upload Timetable</Text>
        <Text style={styles.subtitle}>
          Choose a timetable screenshot or photo from your gallery. The backend uses Google Vision OCR to extract classes and save them to Firestore.
        </Text>
      </View>

      <Pressable onPress={handlePickImage} style={styles.button}>
        <Text style={styles.buttonText}>{submitting ? "Processing..." : "Pick Image from Gallery"}</Text>
      </Pressable>

      {submitting && <ActivityIndicator color={theme.colors.primary} size="large" />}

      {previewUri ? <Image source={{ uri: previewUri }} style={styles.preview} /> : null}

      {result ? (
        <View style={styles.resultCard}>
          <Text style={styles.resultTitle}>Parsed timetable</Text>
          <Text style={styles.resultText}>
            Extracted {result.flatClasses.length} class entries. Open the Schedule tab to review the full weekly timetable.
          </Text>
          <Text numberOfLines={8} style={styles.rawText}>
            {result.rawText}
          </Text>
        </View>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: theme.spacing(1)
  },
  title: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: "800"
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 24
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    paddingVertical: theme.spacing(2)
  },
  buttonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center"
  },
  preview: {
    borderRadius: theme.radius.lg,
    height: 240,
    width: "100%"
  },
  resultCard: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    borderWidth: 1,
    borderColor: theme.colors.border,
    gap: theme.spacing(1.5),
    padding: theme.spacing(2)
  },
  resultTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700"
  },
  resultText: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22
  },
  rawText: {
    color: theme.colors.primary,
    fontSize: 13,
    lineHeight: 20
  }
});
