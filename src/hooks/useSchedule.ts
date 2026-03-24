import { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';

import { db } from '../firebase/config';
import { buildEmptyWeek } from '../lib/datetime';
import { ScheduleDocument } from '../types/schedule';

export function useSchedule(uid?: string) {
  const [schedule, setSchedule] = useState<ScheduleDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!uid) {
      setSchedule(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'schedules', uid),
      (snapshot) => {
        if (snapshot.exists()) {
          setSchedule(snapshot.data() as ScheduleDocument);
        } else {
          setSchedule({ uid, days: buildEmptyWeek() });
        }
        setLoading(false);
      },
      () => setLoading(false)
    );

    return unsubscribe;
  }, [uid]);

  return { schedule, loading };
}
