import { useEffect, useState } from 'react';
import { CATEGORIES } from '../core/businessKind';
import { mediaUrl } from '../core/api';
import type { Business } from '../core/types';
import { getProfile, updateProfile, uploadMedia, deleteMedia, type ProfileUpdate } from './adminApi';

export function AdminProfileEditor({ businessId }: { businessId: number }) {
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
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Kaydedilemedi.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <small className="muted">Yükleniyor…</small>;
  if (error && !business) return <div className="text-danger small">{error}</div>;

  return (
    <div>
      <p className="small muted" style={{ marginBottom: 12 }}>
        Değişiklikler işlem kaydına yazılır ve işletme sahibine bildirim gider. Hizmetler, fiyatlar ve personel buradan değişmez.
      </p>
      <form onSubmit={handleSubmit} className="stack" style={{ gap: 10 }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Ad
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Tür
          <select className="input" value={category ?? ''} onChange={(e) => setCategory(e.target.value as Business['category'] || null)}>
            <option value="">—</option>
            {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Kitle
          <select className="input" value={audience ?? ''} onChange={(e) => setAudience(e.target.value as Business['audience'] || null)}>
            <option value="">—</option>
            <option value="KADIN">Kadın</option>
            <option value="ERKEK">Erkek</option>
            <option value="KARMA">Kadın ve erkek</option>
          </select>
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Telefon
          <input className="input" type="tel" value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Adres
          <textarea className="input" rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
        </label>

        <div className="row" style={{ gap: 8 }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            Enlem
            <input className="input" type="number" step="any" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            Boylam
            <input className="input" type="number" step="any" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
          </label>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Hakkında
          <textarea className="input" rows={4} maxLength={1000} value={bio} onChange={(e) => setBio(e.target.value)} />
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Instagram
          <input className="input" type="url" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/..." />
        </label>

        <div className="row" style={{ gap: 8, alignItems: 'flex-end' }}>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            Açılış
            <input className="input" type="time" value={workStartTime} onChange={(e) => setWorkStartTime(e.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: 1 }}>
            Kapanış
            <input className="input" type="time" value={workEndTime} onChange={(e) => setWorkEndTime(e.target.value)} />
          </label>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span>Kapalı günler</span>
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

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
            {avatarUrl && (
              <div style={{ position: 'relative' }}>
                <img src={mediaUrl(avatarUrl)!} alt="Logo" style={{ width: 64, height: 64, borderRadius: '50%', objectFit: 'cover' }} />
              </div>
            )}
            {business?.galleryImages.map((img: string, idx: number) => (
              <div key={img} style={{ position: 'relative', display: 'inline-flex', flexDirection: 'column', gap: 4, marginRight: 8 }}>
                <img src={mediaUrl(img)!} alt={`Galeri ${idx + 1}`} style={{ width: 72, height: 72, objectFit: 'cover', borderRadius: 4 }} />
                <div className="row" style={{ gap: 4 }}>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleLogoClick(img)}>Logo yap</button>
                  <button type="button" className="btn btn-ghost btn-sm text-danger" onClick={() => handleDeleteImage(img)}>Sil</button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Fotoğraf yükle
          <input className="input" type="file" accept="image/*" multiple onChange={handleFileChange} disabled={uploading} />
          {uploading && <small className="muted">Yükleniyor…</small>}
        </label>

        {error && <div className="form-error">{error}</div>}
        {saveMessage && <div className="notice-ok" role="status">{saveMessage}</div>}

        <button className="btn btn-primary" type="submit" disabled={saving || !name.trim()}>
          {saving ? 'Kaydediliyor…' : 'Profili kaydet'}
        </button>
      </form>
    </div>
  );
}
