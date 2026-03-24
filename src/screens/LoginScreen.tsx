import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { useAuth } from "../context/AuthContext";
import { Screen } from "../components/Screen";
import { theme } from "../constants/theme";
import { RootStackParamList } from "../types";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export function LoginScreen({ navigation }: Props) {
  const { login, register } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit() {
    try {
      setSubmitting(true);
      if (isRegistering) {
        await register(email, password);
      } else {
        await login(email, password);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Something went wrong.";
      Alert.alert("Authentication error", message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Text style={styles.title}>{isRegistering ? "Create your account" : "Welcome back"}</Text>
        <Text style={styles.subtitle}>
          Sign in with Firebase email authentication to keep your timetable synced.
        </Text>
      </View>

      <View style={styles.form}>
        <TextInput
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={theme.colors.textMuted}
          style={styles.input}
          value={email}
        />
        <TextInput
          autoCapitalize="none"
          onChangeText={setPassword}
          placeholder="Password"
          placeholderTextColor={theme.colors.textMuted}
          secureTextEntry
          style={styles.input}
          value={password}
        />

        <Pressable disabled={submitting} onPress={handleSubmit} style={styles.button}>
          <Text style={styles.buttonText}>
            {submitting ? "Working..." : isRegistering ? "Create Account" : "Log In"}
          </Text>
        </Pressable>

        <Pressable onPress={() => setIsRegistering((value) => !value)} style={styles.secondaryButton}>
          <Text style={styles.secondaryText}>
            {isRegistering ? "Already have an account? Log in" : "Need an account? Sign up"}
          </Text>
        </Pressable>

        <Pressable onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>Back to welcome</Text>
        </Pressable>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flex: 1,
    justifyContent: "center",
    gap: theme.spacing(1)
  },
  title: {
    color: theme.colors.text,
    fontSize: 32,
    fontWeight: "800"
  },
  subtitle: {
    color: theme.colors.textMuted,
    fontSize: 16,
    lineHeight: 24
  },
  form: {
    gap: theme.spacing(2),
    marginBottom: theme.spacing(4)
  },
  input: {
    backgroundColor: theme.colors.surface,
    borderColor: theme.colors.border,
    borderRadius: theme.radius.md,
    borderWidth: 1,
    color: theme.colors.text,
    fontSize: 16,
    paddingHorizontal: theme.spacing(2),
    paddingVertical: theme.spacing(2)
  },
  button: {
    backgroundColor: theme.colors.primary,
    borderRadius: theme.radius.md,
    paddingVertical: theme.spacing(2)
  },
  buttonText: {
    color: theme.colors.background,
    fontSize: 16,
    fontWeight: "800",
    textAlign: "center"
  },
  secondaryButton: {
    alignItems: "center"
  },
  secondaryText: {
    color: theme.colors.primary,
    fontSize: 15,
    fontWeight: "600"
  },
  backText: {
    color: theme.colors.textMuted,
    fontSize: 14,
    textAlign: "center"
  }
});
