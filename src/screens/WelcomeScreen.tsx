import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { Screen } from "../components/Screen";
import { theme } from "../constants/theme";
import { RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Welcome">;

export function WelcomeScreen({ navigation }: Props) {
  return (
    <Screen>
      <View style={styles.hero}>
        <Text style={styles.eyebrow}>ClassAlert</Text>
        <Text style={styles.title}>Stay one step ahead of every class.</Text>
        <Text style={styles.subtitle}>
          Upload your timetable once, let OCR turn it into a schedule, and receive reminders before every lecture.
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.cardTitle}>What this app does</Text>
        <Text style={styles.cardText}>Reads timetable images with Google Vision OCR.</Text>
        <Text style={styles.cardText}>Builds a structured weekly schedule in Firestore.</Text>
        <Text style={styles.cardText}>Sends class reminders based on your chosen lead time.</Text>
      </View>

      <Pressable style={styles.button} onPress={() => navigation.navigate("Login")}>
        <Text style={styles.buttonText}>Get Started</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    flex: 1,
    justifyContent: "center",
    gap: theme.spacing(2)
  },
  eyebrow: {
    color: theme.colors.accent,
    fontSize: 16,
    fontWeight: "700",
    textTransform: "uppercase",
    letterSpacing: 1.5
  },
  title: {
    color: theme.colors.text,
    fontSize: 38,
    fontWeight: "800",
    lineHeight: 44
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 17,
    lineHeight: 26
  },
  card: {
    backgroundColor: theme.colors.surface,
    borderWidth: 1,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.lg,
    padding: theme.spacing(3),
    gap: theme.spacing(1)
  },
  cardTitle: {
    color: theme.colors.text,
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4
  },
  cardText: {
    color: theme.colors.textMuted,
    fontSize: 15,
    lineHeight: 22
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.lg,
    marginTop: theme.spacing(3),
    paddingVertical: theme.spacing(2)
  },
  buttonText: {
    color: theme.colors.background,
    fontSize: 17,
    fontWeight: "800",
    textAlign: "center"
  }
});
