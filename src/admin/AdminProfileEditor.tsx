import { useEffect, useState } from 'react';
import { CATEGORIES } from '../core/businessKind';
import { mediaUrl } from '../core/api';
import type { Business } from '../core/types';
import { getProfile, updateProfile, uploadMedia, deleteMedia, type ProfileUpdate } from './adminApi';
import { Ikon } from './PanelIkon';

export function AdminProfileEditor({ businessId, onKaydedildi }: { businessId: number; onKaydedildi?: () => void }) {
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Form state
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Business['category']>(null);
  const [audience, setAudience] = useState<Business['audience']>(null);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<string>('');
  const [longitude, setLongitude] = useState<string>('');
  const [bio, setBio] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [workStartTime, setWorkStartTime] = useState('');
  const [workEndTime, setWorkEndTime] = useState('');
  const [closedDays, setClosedDays] = useState<number[]>([]);

  useEffect(() => {
    let alive = true;
    getProfile(businessId)
      .then((b) => {
        if (!alive) return;
        setBusiness(b);
        setName(b.name ?? '');
        setCategory(b.category);
        setAudience(b.audience);
        setPhoneNumber(b.phoneNumber ?? '');
        setAddress(b.address ?? '');
        setLatitude(b.latitude != null ? String(b.latitude) : '');
        setLongitude(b.longitude != null ? String(b.longitude) : '');
        setBio(b.bio ?? '');
        setInstagramUrl(b.instagramUrl ?? '');
        setAvatarUrl(b.avatarUrl);
        // workStartTime/workEndTime are 'HH:mm:ss' from server, we need 'HH:mm'
        setWorkStartTime(b.workStartTime?.slice(0, 5) ?? '');
        setWorkEndTime(b.workEndTime?.slice(0, 5) ?? '');
        setClosedDays(b.closedDays ?? []);
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : 'Profil yüklenemedi.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => { alive = false; };
  }, [businessId]);

  function handleClosedDayChange(day: number) {
    setClosedDays((prev) => prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b));
  }

  async function handleLogoClick(url: string) {
    setAvatarUrl(url);
  }

  async function handleDeleteImage(url: string) {
    try {
      const updated = await deleteMedia(businessId, url);
      setBusiness(updated);
      // If deleted image was the logo, clear avatarUrl
      if (avatarUrl === url) setAvatarUrl(null);
      onKaydedildi?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Silinemedi.');
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    try {
      const updated = await uploadMedia(businessId, Array.from(files));
      setBusiness(updated);
      onKaydedildi?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Yüklenemedi.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaveMessage(null);
    if (!name.trim()) return;
    setSaving(true);
    try {
      // Sunucu: null/eksik alan değişmez, boş metin alanı temizler; kapalı gün boş dizi = hiç kapalı gün yok
      const payload: ProfileUpdate = {
        name: name.trim(),
        category: category ?? undefined,
        audience: audience ?? undefined,
        phoneNumber: phoneNumber.trim(),
        address: address.trim(),
        latitude: latitude ? Number(latitude) : undefined,
        longitude: longitude ? Number(longitude) : undefined,
        bio: bio.trim(),
        instagramUrl: instagramUrl.trim(),
        avatarUrl: avatarUrl ?? undefined,
        workStartTime: workStartTime || undefined,
        workEndTime: workEndTime || undefined,
        closedDays,
      };
      const updated = await updateProfile(businessId, payload);
      setBusiness(updated);
      // Update form fields with returned data (in case server normalizes)
      setName(updated.name ?? '');
      setCategory(updated.category);
      setAudience(updated.audience);
      setPhoneNumber(updated.phoneNumber ?? '');
      setAddress(updated.address ?? '');
      setLatitude(updated.latitude != null ? String(updated.latitude) : '');
      setLongitude(updated.longitude != null ? String(updated.longitude) : '');
      setBio(updated.bio ?? '');
      setInstagramUrl(updated.instagramUrl ?? '');
      setAvatarUrl(updated.avatarUrl);
      setWorkStartTime(updated.workStartTime?.slice(0, 5) ?? '');
      setWorkEndTime(updated.workEndTime?.slice(0, 5) ?? '');
      setClosedDays(updated.closedDays ?? []);
      setSaveMessage('Kaydedildi. Sahibe bildirim gitti.');
      onKaydedildi?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <small className="yp-field-hint">Yükleniyor…</small>;
  if (error && !business) return <div className="yp-callout yp-callout-danger">{error}</div>;

  return (
    <div>
      <p className="yp-field-hint" style={{ marginBottom: 12 }}>
        Değişiklikler işlem kaydına yazılır ve işletme sahibine bildirim gider. Hizmetler, fiyatlar ve personel buradan değişmez.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <label className="yp-field">
          <span className="yp-field-label">Ad</span>
          <input className="yp-field-input" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label className="yp-field">
          <span className="yp-field-label">Tür</span>
          <select className="yp-field-select" value={category ?? ''} onChange={(e) => setCategory(e.target.value as Business['category'] || null)}>
            <option value="">—</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>

        <label className="yp-field">
          <span className="yp-field-label">Kitle</span>
          <select className="yp-field-select" value={audience ?? ''} onChange={(e) => setAudience(e.target.value as Business['audience'] || null)}>
            <option value="">—</option>
            <option value="KADIN">Kadın</option>
            <option value="ERKEK">Erkek</option>
            <option value="KARMA">Kadın ve erkek</option>
          </select>
        </label>

        <label className="yp-field">
          <span className="yp-field-label">Telefon</span>
          <input className="yp-field-input" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
        </label>

        <label className="yp-field">
          <span className="yp-field-label">Adres</span>
          <textarea className="yp-field-textarea" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>

        <div className="row" style={{ gap: 8 }}>
          <label className="yp-field" style={{ flex: 1 }}>
            <span className="yp-field-label">Enlem</span>
            <input className="yp-field-input" type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
          </label>
          <label className="yp-field" style={{ flex: 1 }}>
            <span className="yp-field-label">Boylam</span>
            <input className="yp-field-input" type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
          </label>
        </div>

        <label className="yp-field">
          <span className="yp-field-label">Hakkında</span>
          <textarea className="yp-field-textarea" rows={4} maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>

        <label className="yp-field">
          <span className="yp-field-label">Instagram</span>
          <input className="yp-field-input" type="url" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/..." />
        </label>

        <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
          <label className="yp-field" style={{ flex: 1 }}>
            <span className="yp-field-label">Açılış</span>
            <input className="yp-field-input" type="time" value={workStartTime} onChange={(e) => setWorkStartTime(e.target.value)} />
          </label>
          <label className="yp-field" style={{ flex: 1 }}>
            <span className="yp-field-label">Kapanış</span>
            <input className="yp-field-input" type="time" value={workEndTime} onChange={(e) => setWorkEndTime(e.target.value)} />
          </label>
        </div>

        <div className="yp-field">
          <span className="yp-field-label">Kapalı günler</span>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            {[
              { value: 1, label: 'Pzt' },
              { value: 2, label: 'Sal' },
              { value: 3, label: 'Çar' },
              { value: 4, label: 'Per' },
              { value: 5, label: 'Cum' },
              { value: 6, label: 'Cmt' },
              { value: 7, label: 'Paz' },
            ].map((d) => (
              <label key={d.value} style={{ display: 'flex', alignItems: 'center', gap: 4, cursor: 'pointer' }}>
                <input type="checkbox" checked={closedDays.includes(d.value)} onChange={() => handleClosedDayChange(d.value)} />
                {d.label}
              </label>
            ))}
          </div>
        </div>

        <div className="yp-photo-edit-grid">
          {avatarUrl && (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="yp-photo-edit-item">
                <img src={mediaUrl(avatarUrl)!} alt="Logo" />
              </div>
              <span className="yp-field-hint">Logo</span>
            </div>
          )}
          {business?.galleryImages.map((img: string, idx: number) => (
            <div key={img} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="yp-photo-edit-item">
                <img src={mediaUrl(img)!} alt={`Galeri ${idx + 1}`} />
              </div>
              <div className="row" style={{ gap: 4 }}>
                <button type="button" className="yp-btn yp-btn-ghost yp-btn-sm" onClick={() => handleLogoClick(img)}>Logo yap</button>
                <button type="button" className="yp-btn yp-btn-ghost yp-btn-sm" onClick={() => handleDeleteImage(img)}>Sil</button>
              </div>
            </div>
          ))}
        </div>

        <label className="yp-btn yp-btn-secondary yp-btn-sm" style={{ cursor: 'pointer' }}>
          <Ikon ad="plus" />
          <span>Fotoğraf ekle</span>
          <input type="file" accept="image/*" multiple onChange={handleFileChange} disabled={uploading} style={{ display: 'none' }} />
        </label>
        {uploading && <small className="yp-field-hint">Yükleniyor…</small>}

        {error && <div className="yp-callout yp-callout-danger">{error}</div>}
        {saveMessage && <div className="yp-callout" role="status">{saveMessage}</div>}

        <button className="yp-btn yp-btn-primary" type="submit" disabled={saving || !name.trim()}>
          {saving ? 'Kaydediliyor…' : 'Profili kaydet'}
        </button>
      </form>
    </div>
  );
}
