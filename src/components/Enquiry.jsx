import { useEffect, useRef, useState } from 'react';
import { business, greeting, shiftingOptions, telLink, whatsappLink } from '../content.js';
import Icon from './Icon.jsx';

const cleanMobile = (value) => value.replace(/[\s()-]/g, '').replace(/^(?:\+?91|0)(?=\d{10}$)/, '');

function validate(v) {
  const errors = {};
  if (!v.name.trim()) errors.name = 'Enter your name.';
  if (!/^[6-9]\d{9}$/.test(cleanMobile(v.mobile))) errors.mobile = 'Enter a 10-digit Indian mobile number.';
  if (!v.from.trim()) errors.from = 'Enter your pickup area.';
  if (!v.to.trim()) errors.to = 'Enter your destination.';
  if (!v.shifting) errors.shifting = 'Choose what you are shifting.';
  return errors;
}

function buildMessage(v) {
  const date = v.date && v.date.split('-').reverse().join('-');
  return [
    'Hello Green World Relocators, I would like a moving quotation.',
    '',
    `Name: ${v.name.trim()}`,
    `Mobile: ${cleanMobile(v.mobile)}`,
    `Moving from: ${v.from.trim()}`,
    `Moving to: ${v.to.trim()}`,
    `Shifting: ${v.shifting}`,
    date && `Preferred date: ${date}`,
    v.notes.trim() && `Other details: ${v.notes.trim()}`,
  ]
    .filter((line) => line || line === '')
    .filter((line, i) => line !== '' || i === 1)
    .join('\n');
}

function Field({ id, label, required, error, className = '', children }) {
  return (
    <div className={`field ${className}`}>
      <label htmlFor={id}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {error && <p className="error" id={`${id}-error`}>{error}</p>}
    </div>
  );
}

export default function Enquiry({ enquiry, update, title = 'Tell Us Where You’re Moving in Madurai' }) {
  const [errors, setErrors] = useState({});
  const [sentLink, setSentLink] = useState('');
  const [today, setToday] = useState();
  const formRef = useRef(null);

  // Set after mount: the prerendered HTML must not contain the build date.
  useEffect(() => {
    const d = new Date();
    setToday([d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'));
  }, []);

  const bind = (name) => ({
    id: name,
    name,
    value: enquiry[name],
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
    onChange: (e) => {
      update({ [name]: e.target.value });
      setSentLink('');
      if (errors[name]) setErrors({ ...errors, [name]: undefined });
    },
  });

  const onSubmit = (e) => {
    e.preventDefault();
    const found = validate(enquiry);
    if (enquiry.date && today && enquiry.date < today) found.date = 'Choose today or a later date.';
    setErrors(found);
    const first = ['name', 'mobile', 'from', 'to', 'shifting', 'date'].find((key) => found[key]);
    if (first) {
      formRef.current.elements[first].focus();
      return;
    }
    const link = whatsappLink(buildMessage(enquiry));
    setSentLink(link);
    const tab = window.open(link, '_blank');
    if (tab) tab.opener = null;
    else window.location.href = link; // pop-up blocked
  };

  return (
    <section className="section enquiry" id="enquiry">
      <div className="wrap enquiry-grid">
        <div className="enquiry-copy">
          <h2>{title}</h2>
          <p>Fill in the details below. Your enquiry will be prepared as a WhatsApp message to Green World Relocators, so you can review it and press Send.</p>
          <div className="direct">
            <h3>Want to speak directly?</h3>
            <a className="big-phone" href={telLink}>{business.phone}</a>
            <a className="text-link" href={whatsappLink(greeting)} target="_blank" rel="noopener noreferrer">Chat on WhatsApp <Icon name="arrow" /></a>
            <p>For a more useful estimate, include accurate pickup and delivery areas and the type of goods you want to move.</p>
          </div>
        </div>
        <form className="form" ref={formRef} onSubmit={onSubmit} noValidate>
          <h3>Request a Free Moving Quotation</h3>
          <Field id="name" label="Your Name" required error={errors.name}>
            <input {...bind('name')} required autoComplete="name" />
          </Field>
          <Field id="mobile" label="Mobile Number" required error={errors.mobile}>
            <input {...bind('mobile')} required type="tel" autoComplete="tel" />
          </Field>
          <Field id="from" label="Moving From" required error={errors.from}>
            <input {...bind('from')} required placeholder="Pickup area" />
          </Field>
          <Field id="to" label="Moving To" required error={errors.to}>
            <input {...bind('to')} required placeholder="Destination area or city" />
          </Field>
          <Field id="shifting" label="What are you shifting?" required error={errors.shifting}>
            <select {...bind('shifting')} required>
              <option value="">Choose one</option>
              {shiftingOptions.map((o) => <option key={o}>{o}</option>)}
            </select>
          </Field>
          <Field id="date" label="Preferred Moving Date" error={errors.date}>
            <input {...bind('date')} type="date" min={today} />
          </Field>
          <Field id="notes" label="Anything else we should know?" className="full">
            <textarea {...bind('notes')} rows="3" placeholder="Floor, lift access, fragile items, packing needs" />
          </Field>
          <div className="full">
            <button className="btn btn-primary btn-wide" type="submit">
              <Icon name="whatsapp" />
              Prepare WhatsApp message
            </button>
            <p className="form-note" role="status">
              {sentLink ? (
                <>Your message is ready in WhatsApp. Press Send there to reach us. <a href={sentLink} target="_blank" rel="noopener noreferrer">Open it again</a></>
              ) : (
                'WhatsApp will open with the details you entered. Review the message and press Send. This form does not independently store your enquiry.'
              )}
            </p>
          </div>
        </form>
      </div>
    </section>
  );
}
