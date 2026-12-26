import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import type { AdminBusiness, AuditEntry, InvoiceProfile, Note, Payment } from './adminApi';
import {
  PLAN_LABELS,
  addNote,
  deleteNote,
  deletePayment,
  getInvoiceProfile,
  getProfile,
  isletmeKayitlari,
  listBusinesses,
  listNotes,
  listPayments,
  updateBusiness,
} from './adminApi';
import type { Business } from '../core/types';
import { mediaUrl } from '../core/api';
import { Ikon } from './PanelIkon';
import { PanelModal } from './PanelModal';
import { AdminProfileEditor } from './AdminProfileEditor';
import { IsletmeDurdur, IsletmeSil } from './PanelIsletmeModallari';
import { HediyeSure, OdemeKaydet, PaketDegistir } from './PanelModallar';
import {
  FIYATLAR,
  bugunIso,
  durum,
  durumMetni,
  faturaMetni,
  faturaSatirlari,
  gunEkle,
  hataMetni,
  islemMetni,
  islemTonu,
  kartDurumu,
  kisaKayitlar,
  sonGorulme,
  tarihMetni,
  tarihNotu,
  telAdresi,
  telefonMetni,
  tl,
  waAdresi,
  yolMetni,
} from './panelOrtak';

const GUNLER = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

function ozetSaatler(p: Business): string {
  const bas = (p.workStartTime ?? '').slice(0, 5);
  const bit = (p.workEndTime ?? '').slice(0, 5);
  if (!bas || !bit) return '—';
  const kapali = Array.isArray(p.closedDays)
    ? p.closedDays.map((d) => GUNLER[d - 1]).filter((x): x is string => !!x)
    : [];
  if (kapali.length > 0) return `${kapali.join(', ')} kapalı · Diğer günler ${bas} – ${bit}`;
  return `Her gün ${bas} – ${bit}`;
}

type ModalTuru = 'paket' | 'odeme' | 'hediye' | 'durdur' | 'sil' | 'profil' | null;

export function PanelIsletme({
  b,
  geri,
  onDegisti,
  onSilindi,
  bildir,
}: {
  b: AdminBusiness;
  geri: 'bugun' | 'isletmeler' | 'odemeler';
  onDegisti: (b: AdminBusiness) => void;
  onSilindi: (id: number) => void;
  bildir: (metin: string, geriAl?: () => void) => void;
}) {
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [paymentsError, setPaymentsError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Note[] | null>(null);
  const [notesError, setNotesError] = useState<string | null>(null);
  const [audit, setAudit] = useState<AuditEntry[] | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [profile, setProfile] = useState<Business | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [fatura, setFatura] = useState<InvoiceProfile | null | undefined>(undefined);
  const [faturaError, setFaturaError] = useState<string | null>(null);

  const [modal, setModal] = useState<ModalTuru>(null);
  const [confirmPayment, setConfirmPayment] = useState<Payment | null>(null);
  const [confirmNote, setConfirmNote] = useState<Note | null>(null);
  const [deletingPayment, setDeletingPayment] = useState(false);
  const [deletingNote, setDeletingNote] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [activeBusy, setActiveBusy] = useState(false);
  const [followBusy, setFollowBusy] = useState(false);
  const [noteBusy, setNoteBusy] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [showAllAudit, setShowAllAudit] = useState(false);

  useEffect(() => {
    let alive = true;
    listPayments(b.id)
      .then((r) => {
        if (alive) setPayments(r);
      })
      .catch((e) => {
        if (alive) setPaymentsError(hataMetni(e));
      });
    listNotes(b.id)
      .then((r) => {
        if (alive) setNotes(r);
      })
      .catch((e) => {
        if (alive) setNotesError(hataMetni(e));
      });
    isletmeKayitlari(b.id)
      .then((r) => {
        if (alive) setAudit(r);
      })
      .catch((e) => {
        if (alive) setAuditError(hataMetni(e));
      });
    getProfile(b.id)
      .then((r) => {
        if (alive) setProfile(r);
      })
      .catch((e) => {
        if (alive) setProfileError(hataMetni(e));
      });
    getInvoiceProfile(b.id)
      .then((r) => {
        if (alive) setFatura(r);
      })
      .catch((e) => {
        if (alive) setFaturaError(hataMetni(e));
      });
    return () => {
      alive = false;
    };
  }, [b.id]);

  const reloadPayments = () => {
    setPaymentsError(null);
    listPayments(b.id)
      .then(setPayments)
      .catch((e) => setPaymentsError(hataMetni(e)));
  };

  const reloadNotes = () => {
    setNotesError(null);
    listNotes(b.id)
      .then(setNotes)
      .catch((e) => setNotesError(hataMetni(e)));
  };

  const reloadAudit = () => {
    setAuditError(null);
    isletmeKayitlari(b.id)
      .then(setAudit)
      .catch((e) => setAuditError(hataMetni(e)));
  };

  const reloadProfile = () => {
    setProfileError(null);
    getProfile(b.id)
      .then(setProfile)
      .catch((e) => setProfileError(hataMetni(e)));
  };

  const uygulaDegisim = (g: AdminBusiness) => {
    onDegisti(g);
    reloadAudit();
  };

  const handlePublish = () => {
    setPublishBusy(true);
    updateBusiness(b.id, { published: !b.published })
      .then((g) => {
        uygulaDegisim(g);
        bildir(g.published ? 'Randevu sayfası yayına alındı' : 'Yayından kaldırıldı');
      })
      .catch((e) => bildir(hataMetni(e)))
      .finally(() => setPublishBusy(false));
  };

  const handleActive = () => {
    setActiveBusy(true);
    updateBusiness(b.id, { active: true })
      .then((g) => {
        uygulaDegisim(g);
        bildir('İşletme yeniden açıldı');
      })
      .catch((e) => bildir(hataMetni(e)))
      .finally(() => setActiveBusy(false));
  };

  const handleFollowUp = (value: string) => {
    setFollowBusy(true);
    const p = value ? { followUpOn: value } : { clearFollowUp: true };
    updateBusiness(b.id, p)
      .then((g) => {
        uygulaDegisim(g);
        bildir(value ? 'Tekrar arama tarihi güncellendi' : 'Tekrar arama tarihi temizlendi');
      })
      .catch((e) => bildir(hataMetni(e)))
      .finally(() => setFollowBusy(false));
  };

  const handleQuick = (days: number) => {
    handleFollowUp(gunEkle(bugunIso(), days));
  };

  const handleAddNote = (e: FormEvent) => {
    e.preventDefault();
    const text = noteText.trim();
    if (!text) return;
    setNoteBusy(true);
    addNote(b.id, text)
      .then(() => {
        setNoteText('');
        reloadNotes();
        reloadAudit();
        bildir('Not eklendi');
      })
      .catch((e2) => bildir(hataMetni(e2)))
      .finally(() => setNoteBusy(false));
  };

  const handleDeletePayment = () => {
    if (!confirmPayment) return;
    setDeletingPayment(true);
    deletePayment(confirmPayment.id)
      .then(() => {
        setConfirmPayment(null);
        reloadPayments();
        reloadAudit();
        bildir('Ödeme silindi');
      })
      .catch((e) => bildir(hataMetni(e)))
      .finally(() => setDeletingPayment(false));
  };

  const handleDeleteNote = () => {
    if (!confirmNote) return;
    setDeletingNote(true);
    deleteNote(confirmNote.id)
      .then(() => {
        setConfirmNote(null);
        reloadNotes();
        reloadAudit();
        bildir('Not silindi');
      })
      .catch((e) => bildir(hataMetni(e)))
      .finally(() => setDeletingNote(false));
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      bildir(label);
    } catch (e) {
      bildir(hataMetni(e));
    }
  };

  const handleOdemeKaydedildi = () => {
    setModal(null);
    reloadPayments();
    reloadAudit();
    listBusinesses()
      .then((liste) => {
        const g = liste.find((x) => x.id === b.id);
        if (g) onDegisti(g);
      })
      .catch((e) => bildir(hataMetni(e)));
  };

  const handleDegisti = (g: AdminBusiness) => {
    setModal(null);
    uygulaDegisim(g);
    reloadNotes(); // hediye süre not da ekler
  };

  const d = durum(b);
  const planLabel = b.plan ? PLAN_LABELS[b.plan] : '—';
  const planFiyat = b.plan ? tl(FIYATLAR[b.plan].ay) + ' / ay' : null;
  const bugun = bugunIso();
  const takipBugun = !!b.followUpOn && b.followUpOn <= bugun;
  const yayindaDegil = !b.published && d !== 'durduruldu';
  const telefon = b.ownerPhone;
  const eposta = b.ownerEmail;
  const publicUrl = b.publicUrl;
  const publicMetin = publicUrl.replace(/^https?:\/\//, '');
  const geriHash = '#' + geri;
  const geriMetin = geri === 'bugun' ? 'Bugün' : geri === 'odemeler' ? 'Ödemeler' : 'İşletmeler';
  const sortedPayments = payments ? [...payments].sort((a, c) => c.paidOn.localeCompare(a.paidOn) || c.id - a.id) : [];
  const fotograflar = profile ? (profile.galleryImages ?? []).slice(0, 6) : [];
  const kart = kartDurumu(b);
  const gosterilenKayitlar = audit ? (showAllAudit ? audit : kisaKayitlar(audit)) : [];

  let callbackText = 'Tekrar arama planlanmadı.';
  if (b.followUpOn === bugun) callbackText = `Bugün aranacak (${tarihMetni(b.followUpOn, true)})`;
  else if (b.followUpOn) callbackText = `${tarihMetni(b.followUpOn, true)} tarihinde ${takipBugun ? 'aranacaktı' : 'aranacak'}.`;

  return (
    <div className="yp-container">
      <a href={geriHash} className="yp-back-link">
        <Ikon ad="arrowLeft" />
        <span>{geriMetin}</span>
      </a>

      <div className="yp-detail-header">
        <div>
          <div className="yp-detail-title-row">
            <h1 className="yp-page-title">{b.name}</h1>
            <span className={`yp-badge yp-badge-${d}`}>
              <span className="yp-badge-dot"></span>
              {durumMetni(b)}
            </span>
            {yayindaDegil && <span className="yp-badge yp-badge-unpub">Yayında değil</span>}
          </div>
          <p className="yp-page-sub">
            {b.ownerName || '—'} · {planLabel}
          </p>
        </div>
        <div className="yp-detail-actions">
          {telefon && (
            <a href={telAdresi(telefon)} className="yp-btn yp-btn-primary">
              <Ikon ad="phone" />
              <span>Ara</span>
            </a>
          )}
          {telefon && (
            <a href={waAdresi(telefon)} className="yp-btn yp-btn-secondary" target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          )}
          <button type="button" className="yp-btn yp-btn-secondary" onClick={() => setModal('profil')}>
            <Ikon ad="edit" />
            <span>Profili düzenle</span>
          </button>
        </div>
      </div>

      {d === 'durduruldu' && (
        <div className="yp-callout yp-callout-ash">
          <Ikon ad="alert" />
          <div>
            <strong>Bu işletme durduruldu.</strong> Randevu sayfası kapalı, sahibi ve personeli giriş yapamaz.
          </div>
        </div>
      )}
      {d === 'odeme_hatasi' && (
        <div className="yp-callout yp-callout-danger">
          <Ikon ad="alert" />
          <div>
            <strong>Karttan ödeme alınamadı.</strong> {kart.alt}. İşletmeye haber verildi. Ödeme havale ya da nakit geldiyse aşağıdaki seyrek işlerden kaydedebilirsin.
          </div>
        </div>
      )}
      {d === 'suresi_doldu' && (
        <div className="yp-callout yp-callout-clay">
          <Ikon ad="alert" />
          <div>
            <strong>{durumMetni(b)}.</strong> {tarihNotu(b)}. Ödeme geldiyse aşağıdaki seyrek işlerden kaydedebilirsin.
          </div>
        </div>
      )}
      {d !== 'durduruldu' && d !== 'suresi_doldu' && d !== 'odeme_hatasi' && takipBugun && (
        <div className="yp-callout yp-callout-warn">
          <Ikon ad="alert" />
          <div>
            <strong>Bugün aranacak.</strong> Görüşmeden sonra not düş ya da yeni bir arama tarihi seç.
          </div>
        </div>
      )}

      <div className="yp-detail-grid">
        <div className="yp-detail-col">
          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">Abonelik</h2>
              <button type="button" className="yp-btn yp-btn-secondary yp-btn-sm" onClick={() => setModal('paket')}>
                Paketi değiştir
              </button>
            </div>
            <div className="yp-info-grid">
              <div>
                <div className="yp-info-item-label">Durum</div>
                <div className="yp-info-item-val">{durumMetni(b)}</div>
              </div>
              <div>
                <div className="yp-info-item-label">Paket</div>
                <div className="yp-info-item-val">{planLabel}</div>
                {planFiyat && <div className="yp-info-item-sub yp-tnum">{planFiyat}</div>}
              </div>
              <div>
                <div className="yp-info-item-label">Tarih</div>
                <div className="yp-info-item-val">{tarihNotu(b)}</div>
              </div>
              <div>
                <div className="yp-info-item-label">Kart</div>
                <div className="yp-info-item-val">{kart.metin}</div>
                {kart.alt && <div className="yp-info-item-sub yp-tnum">{kart.alt}</div>}
              </div>
              <div>
                <div className="yp-info-item-label">Kayıt tarihi</div>
                <div className="yp-info-item-val">{tarihMetni(b.createdAt, true)}</div>
              </div>
            </div>
            {d !== 'durduruldu' && (
              <div className="yp-publish-strip">
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>
                    {b.published ? 'Randevu sayfası yayında' : 'Randevu sayfası yayında değil'}
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--ink-muted)' }}>
                    {b.published
                      ? 'Müşteriler bu bağlantıdan randevu alabilir.'
                      : 'Sayfa gizli, müşteriler şu an göremiyor.'}
                  </div>
                </div>
                <button
                  type="button"
                  className="yp-btn yp-btn-secondary yp-btn-sm"
                  onClick={handlePublish}
                  disabled={publishBusy}
                >
                  {b.published ? 'Yayından kaldır' : 'Yayına al'}
                </button>
              </div>
            )}
          </section>

          <section className="yp-stats-row" aria-label="Kullanım özeti">
            <div className="yp-stat-box">
              <div className="yp-stat-box-label">Personel</div>
              <div className="yp-stat-box-val yp-tnum">{b.staffCount} kişi</div>
            </div>
            <div className="yp-stat-box">
              <div className="yp-stat-box-label">Son 30 gün randevu</div>
              <div className="yp-stat-box-val yp-tnum">{b.appointmentsLast30Days}</div>
            </div>
            <div className="yp-stat-box">
              <div className="yp-stat-box-label">Son görülme</div>
              <div className="yp-stat-box-val yp-small-val yp-tnum">{sonGorulme(b.lastSeenAt)}</div>
            </div>
          </section>

          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">Ödemeler</h2>
            </div>
            {paymentsError ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--clay)' }}>{paymentsError}</p>
            ) : payments === null ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Yükleniyor…</p>
            ) : sortedPayments.length === 0 ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Henüz ödeme kaydı yok.</p>
            ) : (
              <div className="yp-mini-pay-list">
                {sortedPayments.map((p) => (
                  <div className="yp-mini-pay-row" key={p.id}>
                    <div>
                      <div style={{ fontSize: 14.5, fontWeight: 600 }} className="yp-tnum">
                        {tl(p.amount)} · {yolMetni(p.method)}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }} className="yp-tnum">
                        {tarihMetni(p.paidOn, true)}
                      </div>
                      {p.note && (
                        <div style={{ fontSize: 12.5, color: 'var(--ink-muted)' }}>{p.note}</div>
                      )}
                    </div>
                    <button type="button" className="yp-note-del" onClick={() => setConfirmPayment(p)}>
                      Sil
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">İşlem geçmişi</h2>
            </div>
            {auditError ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--clay)' }}>{auditError}</p>
            ) : audit === null ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Yükleniyor…</p>
            ) : audit.length === 0 ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Henüz işlem geçmişi yok.</p>
            ) : (
              <>
                <div className="yp-timeline">
                  {gosterilenKayitlar.map((a) => {
                    const ton = islemTonu(a);
                    return (
                      <div className="yp-timeline-item" key={a.id}>
                        <span
                          className={`yp-timeline-dot${ton ? ` ${ton}` : ''}`}
                          aria-hidden="true"
                        ></span>
                        <div>
                          {a.action === 'KART_FAZLA' && !a.resolvedAt ? (
                            <div className="yp-callout yp-callout-danger" style={{ margin: 0 }}>
                              <Ikon ad="alert" />
                              <div>{islemMetni(a)}</div>
                            </div>
                          ) : (
                            <div>{islemMetni(a)}</div>
                          )}
                          <div className="yp-timeline-date yp-tnum">{tarihMetni(a.createdAt, true)}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
                {gosterilenKayitlar.length < audit.length && (
                  <button type="button" className="yp-link-btn" onClick={() => setShowAllAudit(true)}>
                    Hepsini göster
                  </button>
                )}
              </>
            )}
          </section>

          <section className="yp-rare-box">
            <div className="yp-rare-head">
              <h2 className="yp-rare-title">Seyrek işler</h2>
              <p className="yp-rare-sub">Arada bir gereken işler</p>
            </div>
            <div className="yp-rare-list">
              <div className="yp-rare-row">
                <div>
                  <div className="yp-rare-row-title">Ödeme kaydet</div>
                  <div className="yp-rare-row-desc">
                    Havale ya da nakit geldiyse işle, süre kendiliğinden uzar.
                  </div>
                </div>
                <button
                  type="button"
                  className="yp-btn yp-btn-secondary yp-btn-sm"
                  onClick={() => setModal('odeme')}
                >
                  Ödeme kaydet
                </button>
              </div>
              <div className="yp-rare-row">
                <div>
                  <div className="yp-rare-row-title">Hediye süre ver</div>
                  <div className="yp-rare-row-desc">Destek ya da memnuniyet için ek gün tanımla.</div>
                </div>
                <button
                  type="button"
                  className="yp-btn yp-btn-secondary yp-btn-sm"
                  onClick={() => setModal('hediye')}
                >
                  Hediye ver
                </button>
              </div>
              {b.active ? (
                <div className="yp-rare-row">
                  <div>
                    <div className="yp-rare-row-title">İşletmeyi durdur</div>
                    <div className="yp-rare-row-desc">
                      Randevu sayfası kapanır, sahibi ve personeli giriş yapamaz.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="yp-btn yp-btn-danger-outline yp-btn-sm"
                    onClick={() => setModal('durdur')}
                  >
                    Durdur
                  </button>
                </div>
              ) : (
                <>
                  <div className="yp-rare-row">
                    <div>
                      <div className="yp-rare-row-title">Yeniden aç</div>
                      <div className="yp-rare-row-desc">
                        Randevu sayfası yeniden açılır, sahibi ve personeli giriş yapabilir.
                      </div>
                    </div>
                    <button
                      type="button"
                      className="yp-btn yp-btn-secondary yp-btn-sm"
                      onClick={handleActive}
                      disabled={activeBusy}
                    >
                      Yeniden aç
                    </button>
                  </div>
                  <div className="yp-rare-row">
                    <div>
                      <div className="yp-rare-row-title">İşletmeyi sil</div>
                      <div className="yp-rare-row-desc">
                        Profil ve notlar kalıcı olarak silinir, geri alınamaz.
                      </div>
                    </div>
                    <button
                      type="button"
                      className="yp-btn yp-btn-danger yp-btn-sm"
                      onClick={() => setModal('sil')}
                    >
                      İşletmeyi sil
                    </button>
                  </div>
                </>
              )}
            </div>
          </section>
        </div>

        <div className="yp-detail-col">
          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">İletişim ve profil</h2>
              <button
                type="button"
                className="yp-link-btn"
                style={{ fontSize: 13.5 }}
                onClick={() => setModal('profil')}
              >
                Düzenle
              </button>
            </div>
            <div className="yp-contact-list">
              <div className="yp-contact-row">
                <div>
                  <div className="yp-contact-label">Sahip</div>
                  <div className="yp-contact-val">{b.ownerName || '—'}</div>
                </div>
              </div>
              <div className="yp-contact-row">
                <div>
                  <div className="yp-contact-label">Telefon</div>
                  <div className="yp-contact-val yp-tnum">
                    {telefon ? <a href={telAdresi(telefon)}>{telefonMetni(telefon)}</a> : '—'}
                  </div>
                </div>
                {telefon && (
                  <button
                    type="button"
                    className="yp-btn yp-btn-ghost yp-btn-icon-only"
                    onClick={() => copy(telefon, 'Telefon kopyalandı')}
                    aria-label="Telefonu kopyala"
                  >
                    <Ikon ad="copy" />
                  </button>
                )}
              </div>
              <div className="yp-contact-row">
                <div>
                  <div className="yp-contact-label">E-posta</div>
                  <div className="yp-contact-val">
                    {eposta ? <a href={`mailto:${eposta}`}>{eposta}</a> : '—'}
                  </div>
                </div>
                {eposta && (
                  <button
                    type="button"
                    className="yp-btn yp-btn-ghost yp-btn-icon-only"
                    onClick={() => copy(eposta, 'E-posta kopyalandı')}
                    aria-label="E-postayı kopyala"
                  >
                    <Ikon ad="copy" />
                  </button>
                )}
              </div>
              <div className="yp-contact-row">
                <div>
                  <div className="yp-contact-label">Randevu sayfası</div>
                  <div className="yp-contact-val">
                    {publicUrl ? (
                      <a href={publicUrl} target="_blank" rel="noopener noreferrer">
                        {publicMetin}
                      </a>
                    ) : (
                      '—'
                    )}
                  </div>
                </div>
                {publicUrl && (
                  <button
                    type="button"
                    className="yp-btn yp-btn-ghost yp-btn-icon-only"
                    onClick={() => copy(publicUrl, 'Randevu sayfası bağlantısı kopyalandı')}
                    aria-label="Bağlantıyı kopyala"
                  >
                    <Ikon ad="copy" />
                  </button>
                )}
              </div>
            </div>
            <div className="yp-profile-snippet">
              {profileError ? (
                <div style={{ color: 'var(--clay)' }}>{profileError}</div>
              ) : profile === null ? (
                <div style={{ color: 'var(--ink-muted)' }}>Yükleniyor…</div>
              ) : (
                <>
                  <div>
                    <strong>Adres:</strong> {profile.address || '—'}
                  </div>
                  <div>
                    <strong>Saatler:</strong> {ozetSaatler(profile)}
                  </div>
                  <div>
                    <strong>Fotoğraflar:</strong>{' '}
                    {fotograflar.length === 0 ? (
                      <span style={{ fontSize: 13, color: 'var(--ink-muted)' }}>Fotoğraf eklenmemiş</span>
                    ) : (
                      <div className="yp-photo-strip">
                        {fotograflar.map((f, i) => (
                          <div className="yp-photo-thumb" key={i}>
                            <img src={mediaUrl(f) ?? undefined} alt={`Fotoğraf ${i + 1}`} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>
          </section>

          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">Fatura bilgisi</h2>
              {fatura && (
                <button
                  type="button"
                  className="yp-btn yp-btn-secondary yp-btn-sm"
                  onClick={() => copy(faturaMetni(fatura), 'Fatura bilgisi kopyalandı')}
                >
                  Tümünü kopyala
                </button>
              )}
            </div>
            {faturaError ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--clay)' }}>
                Fatura bilgisi yüklenemedi: {faturaError}
              </p>
            ) : fatura === undefined ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>Yükleniyor…</p>
            ) : fatura === null ? (
              <p style={{ margin: 0, fontSize: 14, color: 'var(--ink-muted)' }}>
                Fatura bilgisi girilmemiş. İşletme kartla abonelik formunu doldurunca burada görünür.
              </p>
            ) : (
              <div className="yp-contact-list">
                {faturaSatirlari(fatura).map((s) => (
                  <div className="yp-contact-row" key={s.ad}>
                    <div>
                      <div className="yp-contact-label">{s.ad}</div>
                      <div className="yp-contact-val yp-tnum">{s.deger}</div>
                    </div>
                    {s.ad !== 'Fatura türü' && (
                      <button
                        type="button"
                        className="yp-btn yp-btn-ghost yp-btn-icon-only"
                        onClick={() => copy(s.deger, `${s.ad} kopyalandı`)}
                        aria-label={`${s.ad} kopyala`}
                      >
                        <Ikon ad="copy" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">Tekrar arama tarihi</h2>
            </div>
            <div className="yp-callback-input-row">
              <input
                type="date"
                className="yp-field-input yp-tnum"
                key={b.followUpOn ?? ''}
                defaultValue={b.followUpOn ?? ''}
                min={bugun}
                aria-label="Tekrar arama tarihi"
                onChange={(e) => {
                  if (e.target.value >= bugun) handleFollowUp(e.target.value);
                }}
                disabled={followBusy}
              />
              {b.followUpOn && (
                <button
                  type="button"
                  className="yp-btn yp-btn-ghost yp-btn-sm"
                  onClick={() => handleFollowUp('')}
                  disabled={followBusy}
                >
                  Temizle
                </button>
              )}
            </div>
            <div className="yp-quick-dates">
              <button
                type="button"
                className="yp-quick-pill"
                onClick={() => handleQuick(0)}
                disabled={followBusy}
              >
                Bugün
              </button>
              <button
                type="button"
                className="yp-quick-pill"
                onClick={() => handleQuick(1)}
                disabled={followBusy}
              >
                Yarın
              </button>
              <button
                type="button"
                className="yp-quick-pill"
                onClick={() => handleQuick(7)}
                disabled={followBusy}
              >
                1 hafta sonra
              </button>
            </div>
            <div className={`yp-callback-status${b.followUpOn === bugun ? ' yp-is-today' : ''}`}>
              {callbackText}
            </div>
          </section>

          <section className="yp-card yp-card-pad">
            <div className="yp-card-head">
              <h2 className="yp-card-title">Notlar</h2>
            </div>
            <form className="yp-note-form" onSubmit={handleAddNote}>
              <textarea
                className="yp-field-textarea"
                name="noteText"
                placeholder="Görüşme notu ya da hatırlatma yaz..."
                required
                maxLength={1000}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
              />
              <div className="yp-note-form-foot">
                <button type="submit" className="yp-btn yp-btn-secondary yp-btn-sm" disabled={noteBusy}>
                  Not ekle
                </button>
              </div>
            </form>
            {notesError ? (
              <p style={{ margin: '12px 0 0', fontSize: 13.5, color: 'var(--clay)' }}>{notesError}</p>
            ) : notes === null ? (
              <p style={{ margin: '12px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>Yükleniyor…</p>
            ) : notes.length === 0 ? (
              <p style={{ margin: '12px 0 0', fontSize: 13.5, color: 'var(--ink-muted)' }}>
                Henüz not eklemedin.
              </p>
            ) : (
              <div className="yp-notes-list">
                {notes.map((n) => (
                  <div className="yp-note-item" key={n.id}>
                    <div className="yp-note-text">{n.text}</div>
                    <div className="yp-note-meta">
                      <span className="yp-tnum">{tarihMetni(n.createdAt, true)}</span>
                      <button type="button" className="yp-note-del" onClick={() => setConfirmNote(n)}>
                        Sil
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {modal === 'paket' && (
        <PaketDegistir b={b} onKapat={() => setModal(null)} onDegisti={handleDegisti} />
      )}
      {modal === 'odeme' && (
        <OdemeKaydet b={b} onKapat={() => setModal(null)} onKaydedildi={handleOdemeKaydedildi} />
      )}
      {modal === 'hediye' && (
        <HediyeSure b={b} onKapat={() => setModal(null)} onDegisti={handleDegisti} />
      )}
      {modal === 'durdur' && (
        <IsletmeDurdur b={b} onKapat={() => setModal(null)} onDegisti={handleDegisti} />
      )}
      {modal === 'sil' && (
        <IsletmeSil
          b={b}
          onKapat={() => setModal(null)}
          onSilindi={(id) => {
            setModal(null);
            onSilindi(id);
          }}
        />
      )}
      {modal === 'profil' && (
        <PanelModal genis baslik="Profili düzenle" onKapat={() => setModal(null)}>
          <div className="yp-modal-body">
            <AdminProfileEditor
              businessId={b.id}
              onKaydedildi={() => {
                reloadProfile();
                reloadAudit();
              }}
            />
          </div>
        </PanelModal>
      )}
      {confirmPayment && (
        <PanelModal baslik="Ödeme silinsin mi?" onKapat={() => setConfirmPayment(null)}>
          <div className="yp-modal-body">
            <p style={{ margin: 0, fontSize: 15 }}>Kayıt silinir, abonelik süresi geri alınmaz.</p>
          </div>
          <div className="yp-modal-foot">
            <button type="button" className="yp-btn yp-btn-secondary" onClick={() => setConfirmPayment(null)}>
              Vazgeç
            </button>
            <button type="button" className="yp-btn yp-btn-danger" onClick={handleDeletePayment} disabled={deletingPayment}>
              Sil
            </button>
          </div>
        </PanelModal>
      )}
      {confirmNote && (
        <PanelModal baslik="Not silinsin mi?" onKapat={() => setConfirmNote(null)}>
          <div className="yp-modal-body">
            <p style={{ margin: 0, fontSize: 15 }}>Bu not kalıcı olarak silinir.</p>
          </div>
          <div className="yp-modal-foot">
            <button type="button" className="yp-btn yp-btn-secondary" onClick={() => setConfirmNote(null)}>
              Vazgeç
            </button>
            <button type="button" className="yp-btn yp-btn-danger" onClick={handleDeleteNote} disabled={deletingNote}>
              Sil
            </button>
          </div>
        </PanelModal>
      )}
    </div>
  );
}
