import * as Notifications from 'expo-notifications';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';

import { Button } from '../components/Button';
import { LoadingState } from '../components/LoadingState';
import { Screen } from '../components/Screen';
import { SectionCard } from '../components/SectionCard';
import { colors, radii, spacing } from '../constants/theme';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase/config';
import { useReminderSettings } from '../hooks/useReminderSettings';

const reminderOptions = [15, 30, 60] as const;

export function SettingsScreen() {
  const { logOut, user } = useAuth();
  const { settings, loading } = useReminderSettings(user?.uid);
  const [saving, setSaving] = useState(false);

  if (loading || !user) {
    return <LoadingState />;
  }

  const currentUser = user;

  async function updateSettings(nextValues: Partial<typeof settings>) {
    try {
      setSaving(true);
      if (typeof nextValues.notificationsEnabled === 'boolean' && nextValues.notificationsEnabled) {
        await Notifications.requestPermissionsAsync();
      }

      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          ...settings,
          ...nextValues,
          email: currentUser.email,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (error) {
      Alert.alert('Settings update failed', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <Screen scroll>
      <SectionCard
        title="Reminder timing"
        subtitle="Choose how early you want reminder notifications before each scheduled class."
      >
        <View style={styles.optionRow}>
          {reminderOptions.map((minutes) => {
            const selected = settings.reminderMinutes === minutes;
            return (
              <Pressable
                key={minutes}
                onPress={() => updateSettings({ reminderMinutes: minutes })}
                style={[styles.optionChip, selected && styles.optionChipSelected]}
              >
                <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{minutes} min</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={styles.helperText}>{saving ? 'Saving changes...' : 'These values are stored on your Firestore user document.'}</Text>
      </SectionCard>

      <SectionCard
        title="Notifications"
        subtitle="Turn class reminders on or off for this account."
      >
        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Enable reminders</Text>
          <Switch
            onValueChange={(value) => updateSettings({ notificationsEnabled: value })}
            thumbColor={settings.notificationsEnabled ? colors.primary : colors.textMuted}
            trackColor={{ false: colors.border, true: colors.primaryDark }}
            value={settings.notificationsEnabled}
          />
        </View>
      </SectionCard>

      <SectionCard title="Account" subtitle={currentUser.email ?? 'Signed in'}>
        <Button label="Sign Out" onPress={logOut} variant="danger" />
      </SectionCard>
    </Screen>
  );
}

const styles = StyleSheet.create({
  optionRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  optionChip: {
    flex: 1,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceAlt,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  optionChipSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryDark,
  },
  optionText: {
    color: colors.textMuted,
    fontWeight: '700',
  },
  optionTextSelected: {
    color: colors.text,
  },
  helperText: {
    color: colors.textMuted,
    fontSize: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  switchLabel: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
  },
});
