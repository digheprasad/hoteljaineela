import { useEffect, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { FiDownload, FiExternalLink, FiLink, FiRefreshCw } from 'react-icons/fi';
import QRCode from 'qrcode';
import { api } from '../services/api';

export default function QRGenerator() {
  const canvasRef = useRef(null);
  const [menuUrl, setMenuUrl] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    api.getSettings()
      .then(({ menu_url }) => setMenuUrl(menu_url || `${window.location.origin}/menu`))
      .catch((settingsError) => setError(settingsError.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!menuUrl || !canvasRef.current) return;
    let active = true;
    QRCode.toCanvas(canvasRef.current, menuUrl, {
      width: 300, margin: 2, errorCorrectionLevel: 'H',
      color: { dark: '#171612', light: '#ffffff' },
    }).catch((qrError) => { if (active) setError(`Could not generate the QR code: ${qrError.message}`); });
    return () => { active = false; };
  }, [menuUrl]);

  const download = () => {
    if (!canvasRef.current) return;
    const link = document.createElement('a');
    link.download = 'jaineela-menu-qr.png';
    link.href = canvasRef.current.toDataURL('image/png');
    link.click();
  };
  const copyUrl = async () => {
    try {
      await navigator.clipboard.writeText(menuUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setError('Could not copy the link. You can select and copy it manually.');
    }
  };

  return (
    <div className="dashboard-content qr-page">
      <Helmet><title>Menu QR Generator | Jaineela</title><meta name="robots" content="noindex, nofollow" /></Helmet>
      <header className="dashboard-header"><div><span className="eyebrow">A LITTLE SIGN, A LOT OF FLAVOUR</span><h1>Your menu, <i>one scan away.</i></h1><p>Put the menu in every guest’s hands, without another printed page.</p></div></header>
      <section className="qr-panel admin-panel">
        <div className="qr-preview"><div className="qr-canvas-wrap">{loading ? <span className="spinner" /> : <canvas ref={canvasRef} aria-label="QR code linking to the restaurant menu" />}</div><span className="qr-brand-label">JAINEELA</span><span className="qr-caption">SCAN TO VIEW OUR MENU</span></div>
        <div className="qr-settings">
          <span className="eyebrow">YOUR PRINT-READY CODE</span>
          <h2>Make room<br />for <i>something good.</i></h2>
          <p>Download your QR code and add it to table cards, menus, or a window sign. Guests will land right on your live menu.</p>
          <label className="qr-url-label">Public menu URL
            <span className="qr-url-input"><FiLink /><input type="url" value={menuUrl} onChange={(event) => setMenuUrl(event.target.value)} placeholder="https://yourrestaurant.com/menu" /></span>
          </label>
          <div className="qr-actions"><button className="button button-admin" onClick={download} disabled={loading || !menuUrl}><FiDownload /> Download PNG</button><a className="button button-muted" href={menuUrl || '/menu'} target="_blank" rel="noreferrer"><FiExternalLink /> Preview</a></div>
          <button className="text-link qr-copy-link" onClick={copyUrl}><FiRefreshCw /> {copied ? 'Copied to clipboard' : 'Copy menu link'}</button>
          {error && <p className="form-error" role="alert">{error}</p>}
          <p className="qr-tip"><strong>Tip:</strong> Print at least 3 cm wide and leave a clear margin around the code for easy scanning.</p>
        </div>
      </section>
    </div>
  );
}
