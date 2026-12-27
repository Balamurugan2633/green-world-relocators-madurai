// Pieces shared by the guide editor and the article editor.
import { useEffect, useRef, useState } from 'react';
import Photo from '../components/Photo.jsx';
import { SITE_URL, preparePhoto } from './github.js';
import { Svg } from './ui.jsx';

export const builtInPhotos = [
  ['intercity', 'Intercity truck'], ['local', 'Street loading'], ['home', 'Home packing'], ['furniture', 'Furniture wrapping'],
  ['office', 'Office move'], ['vehicle', 'Bike / scooter'], ['packing', 'Packing team'], ['loading', 'Unloading'],
  ['storage', 'Storage'], ['appliance', 'Appliance'], ['customer', 'Happy customer'],
];

export const today = () => {
  const d = new Date();
  return [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
};

export function GooglePreview({ slug, title, description, hint = 'Describe the page and include your phone number.' }) {
  const host = SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="a-serp" aria-label="Preview of the Google result">
      <div className="a-serp-site">
        <span className="a-serp-icon">G</span>
        <div><strong>Green World Relocators</strong><span>{host} › blog › {slug || 'web-address'}</span></div>
      </div>
      <p className="a-serp-title">{title || 'Your Google title appears here'}</p>
      <p className="a-serp-desc">{description || `Your Google description appears here. ${hint}`}</p>
    </div>
  );
}

// Picks one of the site's photos, or uploads a new one (resized to WebP).
// onUpload receives { path, base64, dataUrl } for a photo that is saved on publish.
export function PhotoPicker({ image, upload, uploadSrc, onBuiltIn, onUpload }) {
  const [error, setError] = useState('');
  const choose = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setError('');
    try {
      const photo = await preparePhoto(f);
      onUpload({ path: `/uploads/${photo.name}`, base64: photo.base64, dataUrl: photo.dataUrl });
    } catch (err) {
      setError(err.message);
    }
  };
  return (
    <>
      <div className="a-photos" role="radiogroup" aria-label="Photo">
        <label className={`a-photo upload${upload ? ' selected' : ''}`}>
          <input type="file" accept="image/*" onChange={choose} />
          {upload ? <img src={uploadSrc} alt="" /> : <span className="a-photo-upload"><Svg name="upload" size={22} /> Upload photo</span>}
          <span className="a-photo-label">{upload ? 'Your photo · click to replace' : 'Your own photo'}</span>
        </label>
        {builtInPhotos.map(([name, label]) => (
          <label key={name} className={`a-photo${!upload && image === name ? ' selected' : ''}`}>
            <input type="radio" name="photo" checked={!upload && image === name} onChange={() => onBuiltIn(name)} />
            <Photo name={name} alt="" sizes="160px" />
            <span className="a-photo-label">{label}</span>
          </label>
        ))}
      </div>
      {error && <p className="a-error">{error}</p>}
      <p className="a-hint">Uploaded photos are resized to 1344 px wide and converted to WebP automatically, so they load fast on phones.</p>
    </>
  );
}

// Renders the real website page in an iframe, updated as the editor changes.
export function PreviewPane({ kind, data, device, setDevice }) {
  const frame = useRef(null);
  const box = useRef(null);
  const [ready, setReady] = useState(false);
  const [boxWidth, setBoxWidth] = useState(800);
  const width = device === 'mobile' ? 390 : 1280;
  const scale = Math.min(1, (boxWidth - 32) / width);

  useEffect(() => {
    const onMsg = (e) => e.origin === location.origin && e.data === 'gwr-preview-ready' && setReady(true);
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
  }, []);
  useEffect(() => {
    const ro = new ResizeObserver(([entry]) => setBoxWidth(entry.contentRect.width));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => frame.current?.contentWindow.postMessage({ type: 'gwr-preview', kind, data }, location.origin), 120);
    return () => clearTimeout(t);
  }, [kind, data, ready]);

  return (
    <div className="a-preview">
      <div className="a-preview-bar">
        <span><Svg name="eye" /> Live preview</span>
        <div className="a-seg" role="group" aria-label="Preview size">
          <button type="button" className={device === 'desktop' ? 'active' : ''} aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')}><Svg name="desktop" /> Desktop</button>
          <button type="button" className={device === 'mobile' ? 'active' : ''} aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')}><Svg name="mobile" /> Mobile</button>
        </div>
      </div>
      <div className="a-preview-stage" ref={box}>
        <div className={`a-preview-device ${device}`} style={{ width: width * scale }}>
          <iframe
            ref={frame}
            title="Live preview of the page"
            src="preview.html"
            style={{ width, height: `calc((100vh - 9.5rem) / ${scale})`, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}
