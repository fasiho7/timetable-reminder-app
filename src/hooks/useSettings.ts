import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";

import { db } from "../firebase/config";
import { UserSettings } from "../types";
import { useAuth } from "../context/AuthContext";

export function useSettings() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<UserSettings>({
    notificationLeadTime: 15,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(doc(db, "users", user.uid), (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.data();
        setSettings({
          notificationLeadTime: data.notificationLeadTime ?? 15,
          timezone: data.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC"
        });
      }
      setLoading(false);
    });

    return unsubscribe;
  }, [user]);

  async function updateLeadTime(leadTime: 15 | 30 | 60) {
    if (!user) {
      return;
    }

    await setDoc(
      doc(db, "users", user.uid),
      {
        notificationLeadTime: leadTime,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        updatedAt: new Date().toISOString()
      },
      { merge: true }
    );
  }

  return { settings, loading, updateLeadTime };
}
