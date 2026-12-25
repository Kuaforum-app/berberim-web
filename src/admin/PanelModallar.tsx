import { useState } from 'react';
import type { FormEvent } from 'react';
import { PanelModal } from './PanelModal';
import { FIYATLAR, bugunIso, gunEkle, tarihMetni, tl, hataMetni } from './panelOrtak';
import { PLAN_LABELS, addNote, addPayment, updateBusiness } from './adminApi';
import type { AdminBusiness, Plan } from './adminApi';

type M = { b: AdminBusiness; onKapat: () => void };

const PAKETLER: Plan[] = ['BASLANGIC', 'PRO'];

export function PaketDegistir(p: M & { onDegisti: (b: AdminBusiness) => void }) {
  const [secim, setSecim] = useState<Plan>(p.b.plan ?? 'PRO');
  const [suruyor, setSuruyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (suruyor) return;
    setSuruyor(true);
    setHata(null);
    try {
      const guncel = await updateBusiness(p.b.id, { plan: secim });
      p.onDegisti(guncel);
    } catch (err) {
      setHata(hataMetni(err));
      setSuruyor(false);
    }
  }

  return (
    <PanelModal baslik="Paketi değiştir" onKapat={p.onKapat}>
      <form onSubmit={gonder}>
        <div className="yp-modal-body">
          <div style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
            <strong>{p.b.name}</strong> için yeni paketi seç.
          </div>
          <div className="yp-radio-cards">
            {PAKETLER.map((plan) => (
              <label key={plan} className={`yp-radio-card${secim === plan ? ' yp-selected' : ''}`}>
                <input type="radio" name="pkgOption" value={plan} checked={secim === plan} onChange={() => setSecim(plan)} />
                <span className="yp-radio-card-title">{PLAN_LABELS[plan]}</span>
                <span className="yp-radio-card-sub yp-tnum">
                  Ayda {tl(FIYATLAR[plan].ay)} · Yılda {tl(FIYATLAR[plan].yil)}
                </span>
              </label>
            ))}
          </div>
          <div className="yp-field-hint">Bitiş tarihi değişmez.</div>
          {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
        </div>
        <div className="yp-modal-foot">
          <button type="button" className="yp-btn yp-btn-secondary" onClick={p.onKapat}>
            Vazgeç
          </button>
          <button type="submit" className="yp-btn yp-btn-primary" disabled={suruyor}>
            {suruyor ? 'Kaydediliyor…' : 'Paketi güncelle'}
          </button>
        </div>
      </form>
    </PanelModal>
  );
}

export function OdemeKaydet(p: M & { onKaydedildi: () => void }) {
  const plan: Plan = p.b.plan ?? 'PRO';
  const [yol, setYol] = useState<'HAVALE' | 'NAKIT'>('HAVALE');
  const [donem, setDonem] = useState<'aylik' | 'yillik'>('aylik');
  const [tutar, setTutar] = useState<string>(String(FIYATLAR[plan].ay));
  const [tarih, setTarih] = useState<string>(bugunIso());
  const [not, setNot] = useState<string>('');
  const [suruyor, setSuruyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  function donemSec(yeni: 'aylik' | 'yillik') {
    setDonem(yeni);
    setTutar(String(yeni === 'aylik' ? FIYATLAR[plan].ay : FIYATLAR[plan].yil));
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (suruyor) return;
    const amount = Number(tutar);
    if (!Number.isFinite(amount) || amount < 1) {
      setHata('Geçerli bir tutar gir.');
      return;
    }
    setSuruyor(true);
    setHata(null);
    try {
      await addPayment(p.b.id, {
        amount,
        paidOn: tarih,
        method: yol,
        note: not.trim() ? not.trim() : null,
        ...(donem === 'aylik' ? { extendMonths: 1 } : { extendYears: 1 }),
      });
      p.onKaydedildi();
    } catch (err) {
      setHata(hataMetni(err));
      setSuruyor(false);
    }
  }

  return (
    <PanelModal baslik="Ödeme kaydet" onKapat={p.onKapat}>
      <form onSubmit={gonder}>
        <div className="yp-modal-body">
          <div style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
            <strong>{p.b.name}</strong> için kart dışı ödeme kaydı.
          </div>
          <div className="yp-field">
            <span className="yp-field-label">Ödeme yolu</span>
            <div className="yp-radio-cards">
              <label className={`yp-radio-card${yol === 'HAVALE' ? ' yp-selected' : ''}`}>
                <input
                  type="radio"
                  name="method"
                  value="HAVALE"
                  checked={yol === 'HAVALE'}
                  onChange={() => setYol('HAVALE')}
                />
                <span className="yp-radio-card-title">Havale</span>
                <span className="yp-radio-card-sub">Banka transferi / EFT</span>
              </label>
              <label className={`yp-radio-card${yol === 'NAKIT' ? ' yp-selected' : ''}`}>
                <input
                  type="radio"
                  name="method"
                  value="NAKIT"
                  checked={yol === 'NAKIT'}
                  onChange={() => setYol('NAKIT')}
                />
                <span className="yp-radio-card-title">Nakit</span>
                <span className="yp-radio-card-sub">Elden alınan ödeme</span>
              </label>
            </div>
          </div>
          <div className="yp-field">
            <span className="yp-field-label">Dönem</span>
            <div className="yp-radio-cards">
              <label className={`yp-radio-card${donem === 'aylik' ? ' yp-selected' : ''}`}>
                <input
                  type="radio"
                  name="period"
                  value="aylik"
                  checked={donem === 'aylik'}
                  onChange={() => donemSec('aylik')}
                />
                <span className="yp-radio-card-title">1 ay</span>
                <span className="yp-radio-card-sub yp-tnum">{tl(FIYATLAR[plan].ay)}</span>
              </label>
              <label className={`yp-radio-card${donem === 'yillik' ? ' yp-selected' : ''}`}>
                <input
                  type="radio"
                  name="period"
                  value="yillik"
                  checked={donem === 'yillik'}
                  onChange={() => donemSec('yillik')}
                />
                <span className="yp-radio-card-title">1 yıl</span>
                <span className="yp-radio-card-sub yp-tnum">{tl(FIYATLAR[plan].yil)}</span>
              </label>
            </div>
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="rp-amount">
              Tutar (₺)
            </label>
            <input
              className="yp-field-input yp-tnum"
              id="rp-amount"
              name="amount"
              type="number"
              min="1"
              step="1"
              value={tutar}
              onChange={(e) => setTutar(e.target.value)}
              required
            />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="rp-date">
              Tarih
            </label>
            <input
              className="yp-field-input"
              id="rp-date"
              name="paidOn"
              type="date"
              max={bugunIso()}
              value={tarih}
              onChange={(e) => setTarih(e.target.value)}
              required
            />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="rp-note">
              Not (isteğe bağlı)
            </label>
            <input
              className="yp-field-input"
              id="rp-note"
              name="note"
              value={not}
              onChange={(e) => setNot(e.target.value)}
            />
          </div>
          {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
        </div>
        <div className="yp-modal-foot">
          <button type="button" className="yp-btn yp-btn-secondary" onClick={p.onKapat}>
            Vazgeç
          </button>
          <button type="submit" className="yp-btn yp-btn-primary" disabled={suruyor}>
            {suruyor ? 'Kaydediliyor…' : 'Ödemeyi kaydet'}
          </button>
        </div>
      </form>
    </PanelModal>
  );
}

export function HediyeSure(p: M & { onDegisti: (b: AdminBusiness) => void }) {
  const [gun, setGun] = useState<number>(7);
  const [sebep, setSebep] = useState<string>('');
  const [suruyor, setSuruyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const bugun = bugunIso();
  const mevcutBitis = p.b.subscriptionEndsAt ? p.b.subscriptionEndsAt.slice(0, 10) : null;
  const taban = mevcutBitis && mevcutBitis > bugun ? mevcutBitis : bugun;
  const yeniBitis = gunEkle(taban, gun);

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (suruyor) return;
    setSuruyor(true);
    setHata(null);
    try {
      const guncel = await updateBusiness(p.b.id, { endsAt: yeniBitis });
      const metin = `Hediye süre: ${gun} gün${sebep.trim() ? ` · ${sebep.trim()}` : ''}`;
      try {
        await addNote(p.b.id, metin);
      } catch {
        /* not eklenemezse süre yine verilmiş sayılır */
      }
      p.onDegisti(guncel);
    } catch (err) {
      setHata(hataMetni(err));
      setSuruyor(false);
    }
  }

  return (
    <PanelModal baslik="Hediye süre ver" onKapat={p.onKapat}>
      <form onSubmit={gonder}>
        <div className="yp-modal-body">
          <div style={{ fontSize: 14, color: 'var(--ink-secondary)' }}>
            <strong>{p.b.name}</strong> için ücret alınmadan ek süre ekle.
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="gt-days">
              Süre
            </label>
            <select
              className="yp-field-select"
              id="gt-days"
              name="days"
              value={gun}
              onChange={(e) => setGun(Number(e.target.value))}
            >
              <option value={7}>7 gün</option>
              <option value={15}>15 gün</option>
              <option value={30}>1 ay (30 gün)</option>
            </select>
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="gt-reason">
              Sebep (isteğe bağlı)
            </label>
            <input
              className="yp-field-input"
              id="gt-reason"
              name="reason"
              placeholder="Örn. Açılış desteği"
              value={sebep}
              onChange={(e) => setSebep(e.target.value)}
            />
          </div>
          <div className="yp-field-hint">Yeni bitiş: {tarihMetni(yeniBitis, true)}</div>
          {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
        </div>
        <div className="yp-modal-foot">
          <button type="button" className="yp-btn yp-btn-secondary" onClick={p.onKapat}>
            Vazgeç
          </button>
          <button type="submit" className="yp-btn yp-btn-primary" disabled={suruyor}>
            {suruyor ? 'Kaydediliyor…' : 'Hediye süreyi ekle'}
          </button>
        </div>
      </form>
    </PanelModal>
  );
}
