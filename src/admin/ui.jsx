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
    eye: 'M12 5c5 0 9 4.5 10 7-1 2.5-5 7-10 7S3 14.5 2 12c1-2.5 5-7 10-7zm0 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zm0 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
    edit: 'M4 17.2V20h2.8l8.3-8.3-2.8-2.8zm14.7-8.1a1 1 0 0 0 0-1.4l-1.4-1.4a1 1 0 0 0-1.4 0l-1.3 1.3 2.8 2.8z',
    github: 'M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.7c-2.8.6-3.4-1.3-3.4-1.3-.5-1.2-1.1-1.5-1.1-1.5-.9-.6.1-.6.1-.6 1 .1 1.5 1 1.5 1 .9 1.5 2.3 1.1 2.9.8.1-.6.3-1.1.6-1.3-2.2-.3-4.6-1.1-4.6-5a3.9 3.9 0 0 1 1-2.7 3.6 3.6 0 0 1 .1-2.7s.8-.3 2.8 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1a3.600 3.600 0 0 1 .1 2.700 3.900 3.900 0 0 1 1 2.700c0 3.900-2.400 4.700-4.600 5 .4.3.7.9.7 1.900V21c0 .3.2.6.7.5A10 10 0 0 0 12 2z',
    spark: 'M12 2l2.2 6.8L21 11l-6.8 2.2L12 20l-2.2-6.8L3 11l6.8-2.2z',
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
