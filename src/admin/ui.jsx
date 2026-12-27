import { useEffect, useId, useRef } from 'react';

export function Svg({ name, size = 18 }) {
  const paths = {
    plus: 'M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z',
    up: 'm12 8 6 6-1.4 1.4-4.6-4.6-4.6 4.6L6 14z',
    down: 'm12 16-6-6 1.4-1.4 4.6 4.6 4.6-4.6L18 10z',
    trash: 'M9 3h6l1 2h4v2H4V5h4zm-3 6h12l-1 12H7zm4 2v8h1.5v-8zm3.5 0v8H15v-8z',
    back: 'M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z',
    search: 'M10 3a7 7 0 0 1 5.6 11.2l5.1 5.1-1.4 1.4-5.1-5.1A7 7 0 1 1 10 3zm0 2a5 5 0 1 0 0 10 5 5 0 0 0 0-10z',
    external: 'M14 3h7v7h-2V6.4l-9.3 9.3-1.4-1.4L17.6 5H14zM5 5h6v2H5v12h12v-6h2v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z',
    desktop: 'M3 4h18a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1h-7v2h3v2H7v-2h3v-2H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1 2v9h16V6z',
    mobile: 'M8 2h8a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm0 2v16h8V4zm3 13h2v2h-2z',
    upload: 'M11 16V7.8l-3.6 3.6L6 10l6-6 6 6-1.4 1.4L13 7.8V16zM5 18h14v2H5z',
    check: 'm9.5 17.6-5.6-5.6 1.4-1.4 4.2 4.2 9.2-9.2 1.4 1.4z',
    logout: 'M10 4H5v16h5v2H3V2h7zm6.6 3.4L21.2 12l-4.6 4.6-1.4-1.4 2.2-2.2H9v-2h8.4l-2.2-2.2z',
    login: 'M14 4h5v16h-5v2h7V2h-7zM8.6 7.4L7.2 8.8 9.400 11H2v2h7.400l-2.200 2.200 1.400 1.400L13.200 12z',
    eye: 'M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
    edit: 'M4 17.2V20h2.8l8.3-8.3-2.8-2.8zm14.7-8.1a1 1 0 0 0 0-1.4l-1.4-1.4a1 1 0 0 0-1.4 0l-1.3 1.3 2.8 2.8z',
    user: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zm0 2a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5zm0 8c4.400 0 8 2.200 8 5.500V21H4v-2.500C4 15.200 7.600 13 12 13zm0 2c-3.300 0-6 1.500-6 3.500v.5h12v-.5c0-2-2.700-3.500-6-3.500z',
    lock: 'M12 2a5 5 0 0 1 5 5v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1V7a5 5 0 0 1 5-5zm6 10H6v8h12zm-6 2a1.500 1.500 0 0 1 1 2.600V18h-2v-1.400A1.500 1.500 0 0 1 12 14zm0-10a3 3 0 0 0-3 3v3h6V7a3 3 0 0 0-3-3z',
    'eye-off': 'M3.700 2.300l18 18-1.400 1.400-3.300-3.300A10.500 10.500 0 0 1 12 19c-5 0-9-4.500-10-7 .5-1.300 1.700-3.100 3.400-4.600L2.300 3.700zM6.800 8.800C5.600 9.800 4.700 11 4.200 12c1.100 2 4.200 5 7.800 5 1.200 0 2.300-.3 3.300-.8l-1.800-1.800A4 4 0 0 1 8.600 9.700zM12 5c5 0 9 4.500 10 7-.4 1-1.200 2.300-2.300 3.600l-1.400-1.400c.6-.7 1.100-1.500 1.500-2.200-1.100-2-4.200-5-7.800-5-.6 0-1.200.1-1.800.2L8.600 5.600C9.700 5.200 10.800 5 12 5z',
    spark: 'M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z',
    grid: 'M3 3h8v10H3zm2 2v6h4V5zm8-2h8v6h-8zm2 2v2h4V5zM3 15h8v6H3zm2 2v2h4v-2zm8-6h8v10h-8zm2 2v6h4v-6z',
    'plus-box': 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm0 2v14h14V5zm6 3h2v3h3v2h-3v3h-2v-3H8v-2h3z',
    route: 'M6 2a3 3 0 0 1 1 5.8V12a3 3 0 0 0 3 3h4a5 5 0 0 1 4.9 4H17a3 3 0 0 0-3-2h-4a5 5 0 0 1-5-5V7.8A3 3 0 0 1 6 2zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2zm12 12a3 3 0 1 1 0 6 3 3 0 0 1 0-6zm0 2a1 1 0 1 0 0 2 1 1 0 0 0 0-2z',
    sitemap: 'M9 2h6v6h-2v3h6v5h2v6h-6v-6h2v-3H7v3h2v6H3v-6h2v-5h6V8H9zm2 2v2h2V4zM5 18v2h2v-2zm12 0v2h2v-2z',
    sun: 'M12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM11 1h2v3h-2zm0 19h2v3h-2zM3.5 4.9l1.4-1.4 2.1 2.1-1.4 1.4zm13.4 13.4 1.4-1.4 2.1 2.1-1.4 1.4zM1 11h3v2H1zm19 0h3v2h-3zM3.5 19.1l2.1-2.1 1.4 1.4-2.1 2.1zM16.9 5.6 19 3.5l1.4 1.4-2.1 2.1z',
    moon: 'M12.3 2a8 8 0 0 0 9.700 9.700A10 10 0 1 1 12.300 2zm-2.600 2.700a8 8 0 1 0 9.600 9.600 10 10 0 0 1-9.600-9.600z',
    bell: 'M12 2a7 7 0 0 1 7 7v4.600l2 3.400H3l2-3.400V9a7 7 0 0 1 7-7zm0 2a5 5 0 0 0-5 5v5.200L6.500 15h11L17 14.200V9a5 5 0 0 0-5-5zm-2.500 15h5a2.500 2.500 0 0 1-5 0z',
    menu: 'M3 6h18v2H3zm0 5h18v2H3zm0 5h18v2H3z',
    home: 'M12 3l9 8h-3v10h-5v-6h-2v6H6V11H3zm0 2.700L8 9.300V19h1v-6h6v6h1V9.300z',
  };
  return (
    <svg className="svg" width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d={paths[name]} fill="currentColor" />
    </svg>
  );
}

export function Field({ label, hint, error, counter, children }) {
  const id = useId();
  return (
    <div className={`a-field${error ? ' has-error' : ''}`}>
      <div className="a-field-top">
        <label htmlFor={id}>{label}</label>
        {counter}
      </div>
      {typeof children === 'function' ? children(id) : children}
      {error ? <p className="a-error">{error}</p> : hint && <p className="a-hint">{hint}</p>}
    </div>
  );
}

// Shows a length with a colour for the ideal range used by Google.
export function Counter({ value, min, max }) {
  const n = value.length;
  const state = n === 0 ? '' : n > max ? 'over' : n < min ? 'under' : 'good';
  return <span className={`a-counter ${state}`}>{n} / {max}</span>;
}

export function TextArea({ ref: outerRef, ...props }) {
  const ref = useRef(null);
  const setRef = (el) => {
    ref.current = el;
    if (typeof outerRef === 'function') outerRef(el);
    else if (outerRef) outerRef.current = el;
  };
  useEffect(() => {
    const el = ref.current;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight + 2}px`;
  }, [props.value]);
  return <textarea ref={setRef} rows={2} {...props} />;
}

export function Panel({ title, subtitle, children, id, aside }) {
  return (
    <section className="a-panel" id={id}>
      <header className="a-panel-head">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {aside}
      </header>
      <div className="a-panel-body">{children}</div>
    </section>
  );
}

// A list whose items can be added, removed and moved up or down.
export function ListEditor({ items, onChange, renderItem, newItem, addLabel, itemName, compact }) {
  const set = (i, value) => onChange(items.map((it, j) => (j === i ? value : it)));
  const move = (i, d) => {
    const next = [...items];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    onChange(next);
  };
  const remove = (i) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className={`a-list${compact ? ' compact' : ''}`}>
      {items.map((item, i) => (
        <div className="a-list-item" key={i}>
          <div className="a-list-main">{renderItem(item, (v) => set(i, v), i)}</div>
          <div className="a-list-tools">
            <button type="button" className="a-icon-btn" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move ${itemName} ${i + 1} up`}><Svg name="up" /></button>
            <button type="button" className="a-icon-btn" onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label={`Move ${itemName} ${i + 1} down`}><Svg name="down" /></button>
            <button type="button" className="a-icon-btn danger" onClick={() => remove(i)} aria-label={`Remove ${itemName} ${i + 1}`}><Svg name="trash" /></button>
          </div>
        </div>
      ))}
      <button type="button" className="a-add" onClick={() => onChange([...items, typeof newItem === 'function' ? newItem() : newItem])}>
        <Svg name="plus" /> {addLabel}
      </button>
    </div>
  );
}

export function Confirm({ title, children, confirmLabel, danger, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);
  return (
    <div className="a-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div className="a-modal" role="alertdialog" aria-modal="true" aria-labelledby="a-modal-title">
        <h2 id="a-modal-title">{title}</h2>
        <div className="a-modal-body">{children}</div>
        <div className="a-modal-actions">
          <button type="button" className="a-btn ghost" onClick={onCancel}>Cancel</button>
          <button type="button" ref={ref} className={`a-btn ${danger ? 'danger' : 'primary'}`} onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

export function Toasts({ toasts, dismiss }) {
  return (
    <div className="a-toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`a-toast ${t.kind ?? ''}`}>
          <div>
            <strong>{t.title}</strong>
            {t.text && <p>{t.text}</p>}
          </div>
          {t.link && <a href={t.link.href} target="_blank" rel="noopener noreferrer">{t.link.label}</a>}
          <button type="button" className="a-icon-btn" onClick={() => dismiss(t.id)} aria-label="Dismiss">×</button>
        </div>
      ))}
    </div>
  );
}
