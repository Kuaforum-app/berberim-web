import { useState } from 'react';
import type { FormEvent } from 'react';
import { PanelModal } from './PanelModal';
import { FIYATLAR, tl } from './panelOrtak';
import { PLAN_LABELS, createBusiness, deleteBusiness, updateBusiness } from './adminApi';
import type { AdminBusiness, Plan } from './adminApi';
import { checkPassword } from '../core/password';

function randomPassword(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const a = new Uint32Array(12);
    crypto.getRandomValues(a);
    const p = Array.from(a, (x) => chars[x % chars.length]).join('');
    if (checkPassword(p).ok) return p;
  }
}

const PLAN_ORDER: Plan[] = ['BASLANGIC', 'PRO'];

export function YeniIsletme({ onKapat, onEklendi }: { onKapat: () => void; onEklendi: (b: AdminBusiness) => void }) {
  const [ad, setAd] = useState('');
  const [sahip, setSahip] = useState('');
  const [telefon, setTelefon] = useState('');
  const [eposta, setEposta] = useState('');
  const [plan, setPlan] = useState<Plan>('BASLANGIC');
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [sonuc, setSonuc] = useState<{ b: AdminBusiness; sifre: string } | null>(null);
  const [kopyalandi, setKopyalandi] = useState(false);

  async function gonder(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (gonderiliyor) return;
    setGonderiliyor(true);
    setHata(null);
    const sifre = randomPassword();
    try {
      const b = await createBusiness({
        businessName: ad.trim(),
        slug: null,
        ownerFullName: sahip.trim(),
        ownerEmail: eposta.trim(),
        ownerPassword: sifre,
        ownerPhone: telefon.trim() ? telefon.trim() : null,
        trial: true,
        plan,
      });
      onEklendi(b);
      setSonuc({ b, sifre });
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'İşlem tamamlanamadı.');
    } finally {
      setGonderiliyor(false);
    }
  }

  async function kopyala() {
    if (!sonuc) return;
    const metin = `E-posta: ${sonuc.b.ownerEmail ?? ''}\nGeçici şifre: ${sonuc.sifre}`;
    try {
      await navigator.clipboard.writeText(metin);
      setKopyalandi(true);
    } catch {
      setKopyalandi(false);
    }
  }

  if (sonuc) {
    return (
      <PanelModal yalnizDugme baslik="İşletme açıldı" onKapat={onKapat}>
        <div className="yp-modal-body">
          <p style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{sonuc.b.name} açıldı.</p>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>Bu bilgileri sahibine ilet. Şifre bir daha gösterilmez.</p>
          <div className="yp-contact-row">
            <span className="yp-contact-label">E-posta</span>
            <span className="yp-contact-val yp-tnum">{sonuc.b.ownerEmail}</span>
          </div>
          <div className="yp-contact-row">
            <span className="yp-contact-label">Geçici şifre</span>
            <span className="yp-contact-val yp-tnum">{sonuc.sifre}</span>
          </div>
          <p className="yp-field-hint">Sayfası, sahibi e-postasını doğrulayınca yayına girer.</p>
        </div>
        <div className="yp-modal-foot">
          <button type="button" className="yp-btn yp-btn-secondary" onClick={onKapat}>Kapat</button>
          <button type="button" className="yp-btn yp-btn-primary" onClick={kopyala}>
            {kopyalandi ? 'Kopyalandı' : 'Bilgileri kopyala'}
          </button>
        </div>
      </PanelModal>
    );
  }

  return (
    <PanelModal baslik="Yeni işletme ekle" onKapat={onKapat}>
      <form onSubmit={gonder}>
        <div className="yp-modal-body">
          {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="nb-name">İşletme adı</label>
            <input className="yp-field-input" id="nb-name" value={ad} onChange={(e) => setAd(e.target.value)} placeholder="Örn. Makas Erkek Kuaförü" required />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="nb-owner">Sahibin adı</label>
            <input className="yp-field-input" id="nb-owner" value={sahip} onChange={(e) => setSahip(e.target.value)} placeholder="Ad soyad" required />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="nb-phone">Telefon</label>
            <input className="yp-field-input yp-tnum" id="nb-phone" type="tel" value={telefon} onChange={(e) => setTelefon(e.target.value)} placeholder="0555 000 00 09" />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="nb-email">E-posta</label>
            <input className="yp-field-input" id="nb-email" type="email" value={eposta} onChange={(e) => setEposta(e.target.value)} placeholder="sahip9@ornek.com" required />
          </div>
          <div className="yp-field">
            <span className="yp-field-label">Paket</span>
            <div className="yp-radio-cards">
              {PLAN_ORDER.map((p) => (
                <label key={p} className={`yp-radio-card${plan === p ? ' yp-selected' : ''}`}>
                  <input type="radio" name="plan" value={p} checked={plan === p} onChange={() => setPlan(p)} />
                  <span className="yp-radio-card-title">{PLAN_LABELS[p]}</span>
                  <span className="yp-radio-card-sub yp-tnum">Ayda {tl(FIYATLAR[p].ay)} · Yılda {tl(FIYATLAR[p].yil)}</span>
                </label>
              ))}
            </div>
            <span className="yp-field-hint">Yeni işletme önce ücretsiz denemeyle başlar.</span>
          </div>
        </div>
        <div className="yp-modal-foot">
          <button type="button" className="yp-btn yp-btn-secondary" onClick={onKapat}>Vazgeç</button>
          <button type="submit" className="yp-btn yp-btn-primary" disabled={gonderiliyor}>
            {gonderiliyor ? 'Kaydediliyor…' : 'İşletmeyi ekle'}
          </button>
        </div>
      </form>
    </PanelModal>
  );
}

type M = { b: AdminBusiness; onKapat: () => void };

export function IsletmeDurdur(p: M & { onDegisti: (b: AdminBusiness) => void }) {
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);

  async function onayla() {
    if (gonderiliyor) return;
    setGonderiliyor(true);
    setHata(null);
    try {
      const b = await updateBusiness(p.b.id, { active: false });
      p.onDegisti(b);
      p.onKapat();
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'İşlem tamamlanamadı.');
      setGonderiliyor(false);
    }
  }

  return (
    <PanelModal baslik="İşletmeyi durdur" onKapat={p.onKapat}>
      <div className="yp-modal-body">
        {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
        <p style={{ margin: 0, fontSize: 15 }}><strong>{p.b.name}</strong> işletmesini durdurmak istediğine emin misin?</p>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>Randevu sayfası hemen kapanır, sahibi ve personeli giriş yapamaz. İstediğin zaman yeniden açabilirsin.</p>
      </div>
      <div className="yp-modal-foot">
        <button type="button" className="yp-btn yp-btn-secondary" onClick={p.onKapat}>Vazgeç</button>
        <button type="button" className="yp-btn yp-btn-danger" onClick={onayla} disabled={gonderiliyor}>
          {gonderiliyor ? 'Kaydediliyor…' : 'Evet, durdur'}
        </button>
      </div>
    </PanelModal>
  );
}

export function IsletmeSil(p: M & { onSilindi: (id: number) => void }) {
  const [onay, setOnay] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const eslesiyor = onay === p.b.slug;

  async function onayla() {
    if (gonderiliyor || !eslesiyor) return;
    setGonderiliyor(true);
    setHata(null);
    try {
      await deleteBusiness(p.b.id, p.b.slug);
      p.onSilindi(p.b.id);
      p.onKapat();
    } catch (err) {
      setHata(err instanceof Error ? err.message : 'İşlem tamamlanamadı.');
      setGonderiliyor(false);
    }
  }

  return (
    <PanelModal baslik="İşletmeyi kalıcı olarak sil" onKapat={p.onKapat}>
      <div className="yp-modal-body">
        {hata && <div className="yp-callout yp-callout-danger">{hata}</div>}
        <p style={{ margin: 0, fontSize: 15 }}><strong>{p.b.name}</strong> kalıcı olarak silinecek.</p>
        <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-secondary)' }}>Personel, hizmetler, randevular ve fotoğraflar tamamen silinir. Ödeme kayıtları kalır. Bu işlem geri alınamaz.</p>
        <div className="yp-field">
          <label className="yp-field-label" htmlFor="del-confirm">Onaylamak için <code>{p.b.slug}</code> yaz</label>
          <input className="yp-field-input" id="del-confirm" value={onay} onChange={(e) => setOnay(e.target.value)} placeholder={p.b.slug} autoComplete="off" />
        </div>
      </div>
      <div className="yp-modal-foot">
        <button type="button" className="yp-btn yp-btn-secondary" onClick={p.onKapat}>Vazgeç</button>
        <button type="button" className="yp-btn yp-btn-danger" onClick={onayla} disabled={!eslesiyor || gonderiliyor}>
          {gonderiliyor ? 'Kaydediliyor…' : 'Kalıcı olarak sil'}
        </button>
      </div>
    </PanelModal>
  );
}
