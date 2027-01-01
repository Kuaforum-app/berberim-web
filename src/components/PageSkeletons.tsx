import type { CSSProperties } from 'react';

const skel = (style: CSSProperties) => <div className="hb-skel" style={style} />;

export function InviteSkeleton() {
  return (
    <div className="container narrow page" aria-busy="true" aria-label="Davet yükleniyor">
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 16,
          padding: '48px 24px',
        }}
      >
        {skel({ width: 72, height: 72, borderRadius: '50%' })}
        {skel({ width: '60%', height: 14, borderRadius: 4 })}
        {skel({ width: '40%', height: 14, borderRadius: 4 })}
        {skel({ width: '100%', height: 56, borderRadius: 8, marginTop: 8 })}
        {skel({ width: '100%', height: 48, borderRadius: 8 })}
      </div>
    </div>
  );
}

export function AppointmentsListSkeleton() {
  return (
    <div className="container narrow page" aria-busy="true" aria-label="Randevular yükleniyor">
      {skel({ width: '45%', height: 22, borderRadius: 4, marginBottom: 20 })}
      {[0, 1, 2].map((i) => (
        <div key={i} style={{ marginBottom: 12 }}>
          {skel({ width: '100%', height: 88, borderRadius: 12 })}
        </div>
      ))}
    </div>
  );
}

export function AppointmentDetailSkeleton() {
  return (
    <div className="container narrow page" aria-busy="true" aria-label="Randevu detayı yükleniyor">
      {skel({ width: '100%', height: 64, borderRadius: 12, marginBottom: 16 })}
      {skel({ width: '100%', height: 180, borderRadius: 12, marginBottom: 16 })}
      {skel({ width: '100%', height: 140, borderRadius: 12, marginBottom: 16 })}
      {skel({ width: '100%', height: 48, borderRadius: 8 })}
    </div>
  );
}
