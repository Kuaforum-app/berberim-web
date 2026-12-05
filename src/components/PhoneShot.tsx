/**
 * Gerçek uygulama ekran görüntüsü, telefon çerçevesi içinde.
 *
 * Görüntüler 432×960 (9:20). Çerçeve koyu, köşe yarıçapı 30px, gölgeli; genişlik
 * ekran görüntüsünün kendi ölçüsünden bağımsız olarak CSS'ten gelir (LandingPage.css: .shot).
 * Hero dışındaki tüm kullanımlar `loading="lazy"` ile yüklenir.
 */
export function PhoneShot({
  src,
  alt,
  eager = false,
  className = '',
  width = 432,
  height = 960,
}: {
  src: string;
  alt: string;
  eager?: boolean;
  className?: string;
  /** Görüntünün gerçek piksel ölçüsü (yerleşim kaymasını önlemek için). */
  width?: number;
  height?: number;
}) {
  return (
    <span className={`shot${className ? ` ${className}` : ''}`}>
      <img
        src={src}
        alt={alt}
        width={width}
        height={height}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={eager ? 'high' : undefined}
      />
    </span>
  );
}
