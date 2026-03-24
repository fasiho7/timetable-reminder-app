import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';

import { db } from '../firebase/config';
import { ReminderSettings } from '../types/schedule';

const defaults: ReminderSettings = {
  reminderMinutes: 15,
  notificationsEnabled: true,
};

export function useReminderSettings(uid?: string) {
  const [settings, setSettings] = useState<ReminderSettings>(defaults);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setSettings(defaults);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'users', uid),
      (snapshot) => {
        const data = snapshot.data();
        setSettings({
          reminderMinutes: data?.reminderMinutes ?? defaults.reminderMinutes,
          notificationsEnabled: data?.notificationsEnabled ?? defaults.notificationsEnabled,
        });
        setLoading(false);
      },
      () => setLoading(false)
    );

    return unsubscribe;
  }, [uid]);

  return { settings, loading };
}