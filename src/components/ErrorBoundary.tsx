import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  error: Error | null;
}

/**
 * Beklenmeyen bir render hatasında beyaz ekran yerine açıklayıcı bir ekran gösterir.
 *
 * Neden gerekli: React hata sınırı olmadan bir bileşen patladığında tüm ağaç sökülür ve
 * kullanıcı boş beyaz sayfa görür — ne olduğunu söyleyen kimse olmaz, hata da hiçbir yere
 * yazılmaz. Bu sınır hatayı yakalar, konsola yazar ve kullanıcıya "yenile" seçeneği sunar.
 *
 * Not: hata sınırları yalnız render sırasındaki hataları yakalar; olay işleyicileri ve
 * zamanlayıcılar içindeki hatalar için try/catch gerekir (bu projede ağ çağrıları öyle yapılıyor).
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Geliştirmede ve canlıda konsola yaz: hata raporu için tek ipucu bu.
    console.error('Beklenmeyen arayüz hatası:', error, info.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div className="container narrow page" role="alert">
        <h1 className="page-title">Bir şeyler ters gitti</h1>
        <p className="page-subtitle">
          Sayfa beklenmeyen bir hatayla karşılaştı. Randevunuz kaybolmadı; bilgiler cihazınızda ve sunucuda
          duruyor.
        </p>
        <div className="stack" style={{ marginTop: 16 }}>
          <button type="button" className="btn btn-primary btn-block" onClick={() => window.location.reload()}>
            Sayfayı yenileyin
          </button>
          <a className="btn btn-ghost" href="/">Ana sayfaya dönün</a>
        </div>
        {import.meta.env.DEV ? (
          <pre className="notice" style={{ marginTop: 16, whiteSpace: 'pre-wrap', overflowX: 'auto' }}>
            {error.message}
          </pre>
        ) : null}
      </div>
    );
  }
}
