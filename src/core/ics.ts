/**
 * Telefonun takvimine eklenecek .ics dosyası (tarayıcıda üretilir, sunucuya gitmez).
 * Saatler işletmenin yerel saati ("2026-12-01T13:30:00", Türkiye). Türkiye 2016'dan beri sabit UTC+3 olduğu için
 * dosyaya UTC yazılır (saat dilimi tanımı gerekmez, her takvim aynı okur).
 */
export interface CalendarEvent {
  uid: string;
  title: string;
  start: string;
  end: string;
  location?: string | null;
  description?: string;
  url?: string;
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
/** "2026-12-01T13:30:00" (Türkiye) → "20261201T103000Z" */
const utc = (local: string) => {
  const [d, t = '00:00:00'] = local.split('T');
  const [y, mo, da] = d.split('-').map(Number);
  const [h, mi, s = 0] = t.split(':').map(Number);
  return new Date(Date.UTC(y, mo - 1, da, h - 3, mi, s)).toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
};

export function buildIcs(e: CalendarEvent): string {
  const now = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//HadiBakima//Randevu//TR',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${e.uid}@hadibakima.com`,
    `DTSTAMP:${now}`,
    `DTSTART:${utc(e.start)}`,
    `DTEND:${utc(e.end)}`,
    `SUMMARY:${esc(e.title)}`,
    e.location ? `LOCATION:${esc(e.location)}` : null,
    e.description ? `DESCRIPTION:${esc(e.description)}` : null,
    e.url ? `URL:${e.url}` : null,
    // 2 saat önce telefon hatırlatsın
    'BEGIN:VALARM',
    'TRIGGER:-PT2H',
    'ACTION:DISPLAY',
    `DESCRIPTION:${esc(e.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lines.filter(Boolean).join('\r\n') + '\r\n';
}

/** .ics dosyasını indirir; telefonda takvim uygulaması "Ekle" diye açar. */
export function downloadIcs(e: CalendarEvent, fileName = 'randevu.ics'): void {
  const blob = new Blob([buildIcs(e)], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
