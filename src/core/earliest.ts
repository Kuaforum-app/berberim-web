import { useEffect, useState } from 'react';
import type { Business } from './types';
import { isPackage } from './combo';
import { getSlots } from '../services/publicService';

/** Bir personelin (bugün ya da yarın) en erken boş saati. */
export interface Earliest {
  day: 'Bugün' | 'Yarın';
  time: string; // "HH:mm"
}

function iso(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Her personel için bugünün/yarının ilk boş saati (personelin yaptığı en kısa tekli hizmetle).
 * Yalnız bilgi amaçlı: hata olursa sessizce boş kalır.
 */
export function useEarliest(b: Business | null, enabled: boolean): Record<number, Earliest | null> {
  const [map, setMap] = useState<Record<number, Earliest | null>>({});
  useEffect(() => {
    if (!b || !enabled) return;
    let live = true;
    const singles = b.services.filter((s) => !isPackage(s)).sort((x, y) => (x.durationMinutes ?? 999) - (y.durationMinutes ?? 999));
    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86_400_000);
    Promise.all(
      b.staff.map(async (st) => {
        const svc = singles.find((s) => st.serviceIds.includes(s.id));
        if (!svc) return [st.id, null] as const;
        try {
          for (const [day, d] of [['Bugün', today], ['Yarın', tomorrow]] as const) {
            const slots = await getSlots(b.slug, [svc.id], st.id, iso(d));
            if (slots.length > 0) return [st.id, { day, time: slots[0].time.slice(0, 5) }] as const;
          }
        } catch {
          /* ipucu: gösterilmez */
        }
        return [st.id, null] as const;
      }),
    ).then((rows) => {
      if (live) setMap(Object.fromEntries(rows));
    });
    return () => {
      live = false;
    };
  }, [b, enabled]);
  return map;
}

/** En erken olanı seçer (Bugün önce, sonra saat). */
export function soonest(list: (Earliest | null | undefined)[]): Earliest | null {
  return (
    list
      .filter((x): x is Earliest => !!x)
      .sort((a, c) => (a.day === c.day ? a.time.localeCompare(c.time) : a.day === 'Bugün' ? -1 : 1))[0] ?? null
  );
}
