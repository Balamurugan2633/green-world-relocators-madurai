import { useEffect, useMemo, useRef, useState } from 'react';
import { normaliseGuide, slugify } from '../blog.js';
import Photo from '../components/Photo.jsx';
import { groupLabel } from './Dashboard.jsx';
import { GUIDES_DIR, SITE_URL, UPLOADS_DIR, preparePhoto, textToBase64 } from './github.js';
import { Confirm, Counter, Field, ListEditor, Panel, Svg, TextArea } from './ui.jsx';

const builtInPhotos = [
  ['intercity', 'Intercity truck'], ['local', 'Street loading'], ['home', 'Home packing'], ['furniture', 'Furniture wrapping'],
  ['office', 'Office move'], ['vehicle', 'Bike / scooter'], ['packing', 'Packing team'], ['loading', 'Unloading'],
  ['storage', 'Storage'], ['appliance', 'Appliance'], ['customer', 'Happy customer'],
];

const blankGuide = (order) => ({
  order, slug: '', published: true, group: 'city', place: '', to: '', image: 'intercity', upload: '', imageAlt: '',
  metaTitle: '', description: '', h1: '', summary: '',
  facts: [{ label: 'Route', value: '' }, { label: 'Approx. road distance', value: '' }, { label: 'State border', value: '' }],
  intro: [''],
  sections: [{ h: '', p: [''], list: [] }],
  faqs: [{ q: '', a: '' }],
});

const fromFile = (data) => ({
  ...blankGuide(100),
  ...data,
  facts: data.facts ?? [],
  intro: data.intro ?? [],
  sections: (data.sections ?? []).map((s) => ({ h: s.h ?? '', p: s.p ?? [], list: s.list ?? [] })),
  faqs: data.faqs ?? [],
  upload: data.upload ?? '',
  to: data.to ?? '',
});

// The JSON written to content/guides/<slug>.json, without empty rows.
function serialise(d) {
  const t = (s) => (s ?? '').trim();
  const out = {
    order: Number(d.order) || 100,
    slug: t(d.slug),
    published: d.published !== false,
    group: d.group,
    place: t(d.place),
    to: t(d.to),
    image: d.image,
    ...(t(d.upload) && { upload: t(d.upload) }),
    imageAlt: t(d.imageAlt),
    metaTitle: t(d.metaTitle),
    description: t(d.description),
    h1: t(d.h1),
    summary: t(d.summary),
    facts: d.facts.map((f) => ({ label: t(f.label), value: t(f.value) })).filter((f) => f.label && f.value),
    intro: d.intro.map(t).filter(Boolean),
    sections: d.sections
      .map((s) => {
        const p = s.p.map(t).filter(Boolean);
        const list = s.list.map(t).filter(Boolean);
        return { h: t(s.h), ...(p.length && { p }), ...(list.length && { list }) };
      })
      .filter((s) => s.h),
    faqs: d.faqs.map((f) => ({ q: t(f.q), a: t(f.a) })).filter((f) => f.q && f.a),
  };
  return out;
}

const suggestSlug = (d) => slugify(d.group === 'local' ? `${d.place}-local-house-shifting` : `madurai-to-${d.place}-packers-and-movers`);
const suggestTitle = (d) => (d.group === 'local' ? `Local House Shifting in ${d.place} | Green World Relocators` : `Packers and Movers Madurai to ${d.place} | Green World Relocators`);
const suggestDescription = (d) =>
  d.group === 'local'
    ? `Shifting house within ${d.place}? Practical tips on access, packing and timing for a local move. Call 9894709020 for a quotation.`
    : `Moving from Madurai to ${d.place}? Plan your house shifting with practical tips on packing, timing and what to ask before booking. Call 9894709020.`;

function validate(d, otherSlugs) {
  const e = {};
  if (!d.h1.trim()) e.h1 = 'Add a page heading.';
  if (!d.place.trim()) e.place = 'Add the destination.';
  if (!d.slug.trim()) e.slug = 'Add a web address.';
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug.trim())) e.slug = 'Use lowercase letters, numbers and single hyphens only.';
  else if (otherSlugs.has(d.slug.trim())) e.slug = 'Another guide already uses this web address.';
  if (!d.metaTitle.trim()) e.metaTitle = 'Add the title Google shows.';
  if (!d.description.trim()) e.description = 'Add the description Google shows.';
  if (!d.intro.some((p) => p.trim())) e.intro = 'Add at least one introduction paragraph.';
  if (!d.summary.trim()) e.summary = 'Add a short summary for the blog card.';
  return e;
}

const sectionLinks = [['basics', 'Basics'], ['google', 'Google'], ['photo', 'Photo'], ['facts', 'Route facts'], ['content', 'Content'], ['faqs', 'FAQs']];

function GooglePreview({ d }) {
  const host = SITE_URL.replace(/^https?:\/\//, '').replace(/\/$/, '');
  return (
    <div className="a-serp" aria-label="Preview of the Google result">
      <div className="a-serp-site">
        <span className="a-serp-icon">G</span>
        <div><strong>Green World Relocators</strong><span>{host} › blog › {d.slug || 'web-address'}</span></div>
      </div>
      <p className="a-serp-title">{d.metaTitle || 'Your Google title appears here'}</p>
      <p className="a-serp-desc">{d.description || 'Your Google description appears here. Describe the route and include your phone number.'}</p>
    </div>
  );
}

function PreviewPane({ data, device, setDevice }) {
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
    const t = setTimeout(() => frame.current?.contentWindow.postMessage({ type: 'gwr-guide', guide: data }, location.origin), 120);
    return () => clearTimeout(t);
  }, [data, ready]);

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
            title="Live preview of the guide page"
            src="preview.html"
            style={{ width, height: `calc((100vh - 9.5rem) / ${scale})`, transform: `scale(${scale})` }}
          />
        </div>
      </div>
    </div>
  );
}

export default function Editor({ client, guides, file, photoCache, addPhoto, onBack, onSaved, onError }) {
  const isNew = !file;
  const [draft, setDraft] = useState(() => (file ? fromFile(file.data) : blankGuide(Math.max(0, ...guides.map((g) => Number(g.data.order) || 0)) + 10)));
  const [baseline, setBaseline] = useState(() => JSON.stringify(serialise(draft)));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [slugUnlocked, setSlugUnlocked] = useState(isNew);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [tab, setTab] = useState('edit');
  const [pendingPhoto, setPendingPhoto] = useState(null); // { path, base64, dataUrl }
  const [photoError, setPhotoError] = useState('');

  const set = (changes) =>
    setDraft((d) => {
      const next = { ...d, ...changes };
      if (!slugTouched && ('place' in changes || 'group' in changes)) next.slug = next.place.trim() ? suggestSlug(next) : '';
      return next;
    });

  const otherSlugs = useMemo(
    () => new Set(guides.filter((g) => g.path !== file?.path).map((g) => normaliseGuide(g.data, g.path).slug)),
    [guides, file],
  );
  const errors = validate(draft, otherSlugs);
  const shownErrors = showErrors ? errors : {};
  const output = serialise(draft);
  const dirty = JSON.stringify(output) !== baseline || Boolean(pendingPhoto);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const uploadSrc = draft.upload && (pendingPhoto?.path === draft.upload ? pendingPhoto.dataUrl : photoCache[draft.upload] ?? draft.upload);
  const previewData = useMemo(() => ({ ...output, place: output.place || 'your destination', upload: uploadSrc || undefined, slug: output.slug || 'new-guide' }), [JSON.stringify(output), uploadSrc]); // eslint-disable-line react-hooks/exhaustive-deps

  const back = () => (dirty ? setConfirm('leave') : onBack());

  const choosePhoto = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setPhotoError('');
    try {
      const photo = await preparePhoto(f);
      const path = `/uploads/${photo.name}`;
      setPendingPhoto({ path, base64: photo.base64, dataUrl: photo.dataUrl });
      set({ upload: path, imageAlt: draft.imageAlt || '' });
    } catch (err) {
      setPhotoError(err.message);
    }
  };

  const publish = async () => {
    setShowErrors(true);
    if (Object.keys(errors).length) {
      document.querySelector('.a-field.has-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      const path = `${GUIDES_DIR}/${output.slug}.json`;
      const renamed = file && file.path !== path;
      if ((isNew || renamed) && (await client.exists(path))) throw new Error('A guide file with this web address already exists. Choose a different web address.');
      if (pendingPhoto && pendingPhoto.path === output.upload) {
        await client.putFile(`${UPLOADS_DIR}/${pendingPhoto.path.split('/').pop()}`, pendingPhoto.base64, `Upload photo for guide: ${output.slug}`);
        addPhoto(pendingPhoto.path, pendingPhoto.dataUrl);
      }
      const verb = isNew ? 'Add' : 'Update';
      const res = await client.putFile(path, textToBase64(`${JSON.stringify(output, null, 2)}\n`), `${verb} guide: ${output.slug}`, renamed || isNew ? undefined : file.sha);
      let commit = res.commit;
      if (renamed) commit = (await client.deleteFile(file.path, file.sha, `Rename guide: ${file.path} → ${path}`)).commit;
      setPendingPhoto(null);
      setBaseline(JSON.stringify(output));
      setShowErrors(false);
      onSaved({ path, sha: res.sha, data: output, previousPath: file?.path }, commit, isNew ? 'Guide published' : output.published ? 'Changes published' : 'Saved as hidden');
    } catch (err) {
      onError(err);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setConfirm(null);
    setSaving(true);
    try {
      const { commit } = await client.deleteFile(file.path, file.sha, `Delete guide: ${draft.slug}`);
      onSaved({ path: file.path, previousPath: file.path, deleted: true }, commit, 'Guide deleted');
    } catch (err) {
      onError(err);
      setSaving(false);
    }
  };

  const errorCount = Object.keys(shownErrors).length;

  return (
    <div className="a-editor">
      <header className="a-editor-bar">
        <button type="button" className="a-btn ghost" onClick={back}><Svg name="back" /> Guides</button>
        <div className="a-editor-title">
          <h1>{draft.h1 || (isNew ? 'New guide' : 'Untitled guide')}</h1>
          <span className={`a-save-state ${dirty ? 'dirty' : ''}`}>{dirty ? 'Unpublished changes' : isNew ? 'Not published yet' : 'All changes published'}</span>
        </div>
        <div className="a-seg a-tabs" role="group" aria-label="Edit or preview">
          <button type="button" className={tab === 'edit' ? 'active' : ''} onClick={() => setTab('edit')}><Svg name="edit" /> Edit</button>
          <button type="button" className={tab === 'preview' ? 'active' : ''} onClick={() => setTab('preview')}><Svg name="eye" /> Preview</button>
        </div>
        <label className="a-switch">
          <input type="checkbox" checked={draft.published !== false} onChange={(e) => set({ published: e.target.checked })} />
          <span className="a-switch-track" aria-hidden="true" />
          <span>{draft.published !== false ? 'Live on website' : 'Hidden'}</span>
        </label>
        {!isNew && output.published && (
          <a className="a-btn ghost" href={`/blog/${file && normaliseGuide(file.data, file.path).slug}/`} target="_blank" rel="noopener noreferrer"><Svg name="external" /> View page</a>
        )}
        <button type="button" className="a-btn primary" onClick={publish} disabled={saving || (!dirty && !isNew)}>
          {saving ? <><span className="a-spinner light" /> Publishing…</> : <><Svg name="check" /> {isNew ? 'Publish guide' : 'Publish changes'}</>}
        </button>
      </header>

      <div className={`a-editor-body tab-${tab}`}>
        <div className="a-form">
          <nav className="a-jump" aria-label="Form sections">
            {sectionLinks.map(([id, label]) => <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }}>{label}</a>)}
          </nav>

          {errorCount > 0 && (
            <div className="a-alert" role="alert">
              <strong>{errorCount === 1 ? '1 thing needs' : `${errorCount} things need`} attention before publishing.</strong>
              <ul>{Object.values(shownErrors).map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          )}

          <Panel id="basics" title="Basics" subtitle="What the guide is about and where it appears.">
            <Field label="Page heading" hint="The main heading on the page. Example: Packers and Movers from Madurai to Salem" error={shownErrors.h1}>
              {(id) => <input id={id} className="a-input lg" value={draft.h1} onChange={(e) => set({ h1: e.target.value })} placeholder="Packers and Movers from Madurai to …" />}
            </Field>
            <div className="a-row">
              <Field label="Destination" hint="City, state or area. For local guides, use Madurai." error={shownErrors.place}>
                {(id) => <input id={id} className="a-input" value={draft.place} onChange={(e) => set({ place: e.target.value })} placeholder="Salem" />}
              </Field>
              <Field label="Group on the blog page">
                {(id) => (
                  <select id={id} className="a-input" value={draft.group} onChange={(e) => set({ group: e.target.value })}>
                    {Object.entries(groupLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                )}
              </Field>
            </div>
            <Field
              label="Web address"
              error={shownErrors.slug}
              hint={slugUnlocked ? 'Lowercase words joined by hyphens. Filled in automatically from the destination.' : 'Changing the address of a published page makes Google lose it. Only change it if you must.'}
            >
              {(id) => (
                <div className="a-slug">
                  <span>/blog/</span>
                  <input id={id} value={draft.slug} disabled={!slugUnlocked} onChange={(e) => { setSlugTouched(true); set({ slug: e.target.value.toLowerCase().replace(/\s+/g, '-') }); }} />
                  <span>/</span>
                  {!slugUnlocked && <button type="button" className="a-link" onClick={() => setSlugUnlocked(true)}>Change</button>}
                </div>
              )}
            </Field>
            <div className="a-row">
              <Field label="Prefill “Moving to” in the enquiry form" hint="Usually the destination. Leave empty to not prefill.">
                {(id) => <input id={id} className="a-input" value={draft.to} onChange={(e) => set({ to: e.target.value })} placeholder={draft.place || 'Salem'} />}
              </Field>
              <Field label="Order in lists" hint="Smaller numbers appear first.">
                {(id) => <input id={id} className="a-input" type="number" value={draft.order} onChange={(e) => set({ order: e.target.value })} />}
              </Field>
            </div>
            <Field label="Card summary" hint="One or two sentences shown on the blog page card." error={shownErrors.summary} counter={<Counter value={draft.summary} min={60} max={160} />}>
              {(id) => <TextArea id={id} className="a-input" value={draft.summary} onChange={(e) => set({ summary: e.target.value })} />}
            </Field>
          </Panel>

          <Panel
            id="google"
            title="Google search"
            subtitle="How this page appears in Google results."
            aside={draft.place && (!draft.metaTitle || !draft.description) && (
              <button type="button" className="a-btn soft" onClick={() => set({ metaTitle: draft.metaTitle || suggestTitle(draft), description: draft.description || suggestDescription(draft) })}><Svg name="spark" /> Suggest</button>
            )}
          >
            <GooglePreview d={draft} />
            <Field label="Google title" hint="Keep under about 60 characters, with the route first." error={shownErrors.metaTitle} counter={<Counter value={draft.metaTitle} min={30} max={60} />}>
              {(id) => <input id={id} className="a-input" value={draft.metaTitle} onChange={(e) => set({ metaTitle: e.target.value })} />}
            </Field>
            <Field label="Google description" hint="About 120–160 characters. Mention the route and your phone number." error={shownErrors.description} counter={<Counter value={draft.description} min={120} max={160} />}>
              {(id) => <TextArea id={id} className="a-input" value={draft.description} onChange={(e) => set({ description: e.target.value })} />}
            </Field>
          </Panel>

          <Panel id="photo" title="Photo" subtitle="Shown at the top of the guide and on its blog card.">
            <div className="a-photos" role="radiogroup" aria-label="Photo">
              <label className={`a-photo upload${draft.upload ? ' selected' : ''}`}>
                <input type="file" accept="image/*" onChange={choosePhoto} />
                {draft.upload ? <img src={uploadSrc} alt="" /> : <span className="a-photo-upload"><Svg name="upload" size={22} /> Upload photo</span>}
                <span className="a-photo-label">{draft.upload ? 'Your photo · click to replace' : 'Your own photo'}</span>
              </label>
              {builtInPhotos.map(([name, label]) => (
                <label key={name} className={`a-photo${!draft.upload && draft.image === name ? ' selected' : ''}`}>
                  <input type="radio" name="photo" checked={!draft.upload && draft.image === name} onChange={() => { set({ image: name, upload: '' }); setPendingPhoto(null); }} />
                  <Photo name={name} alt="" sizes="160px" />
                  <span className="a-photo-label">{label}</span>
                </label>
              ))}
            </div>
            {photoError && <p className="a-error">{photoError}</p>}
            <p className="a-hint">Uploaded photos are resized to 1344 px wide and converted to WebP automatically, so they load fast on phones.</p>
            <Field label="Photo description" hint="Describe the photo for Google and screen readers, e.g. “Movers loading cartons into a truck”.">
              {(id) => <input id={id} className="a-input" value={draft.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} />}
            </Field>
          </Panel>

          <Panel id="facts" title="Route at a glance" subtitle="Short facts shown in the box beside the heading.">
            <ListEditor
              compact
              items={draft.facts}
              onChange={(facts) => set({ facts })}
              newItem={{ label: '', value: '' }}
              addLabel="Add fact"
              itemName="fact"
              renderItem={(f, setF) => (
                <div className="a-row tight">
                  <input className="a-input" aria-label="Label" placeholder="Label, e.g. Approx. road distance" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} />
                  <input className="a-input" aria-label="Value" placeholder="Value, e.g. About 230 km" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
                </div>
              )}
            />
          </Panel>

          <Panel id="content" title="Content" subtitle="The introduction and sections of the guide.">
            <Field label="Introduction" hint="The first paragraph appears in the green header; the rest appear under the photo." error={shownErrors.intro}>
              <ListEditor
                items={draft.intro}
                onChange={(intro) => set({ intro })}
                newItem=""
                addLabel="Add paragraph"
                itemName="paragraph"
                renderItem={(p, setP, i) => <TextArea className="a-input" aria-label={`Introduction paragraph ${i + 1}`} value={p} onChange={(e) => setP(e.target.value)} placeholder={i === 0 ? 'Why people move on this route, in two or three sentences.' : ''} />}
              />
            </Field>
            <h3 className="a-subhead">Sections</h3>
            <ListEditor
              items={draft.sections}
              onChange={(sections) => set({ sections })}
              newItem={() => ({ h: '', p: [''], list: [] })}
              addLabel="Add section"
              itemName="section"
              renderItem={(s, setS, i) => (
                <div className="a-section">
                  <span className="a-section-no">Section {i + 1}</span>
                  <input className="a-input strong" aria-label={`Section ${i + 1} heading`} placeholder="Section heading" value={s.h} onChange={(e) => setS({ ...s, h: e.target.value })} />
                  <ListEditor
                    items={s.p}
                    onChange={(p) => setS({ ...s, p })}
                    newItem=""
                    addLabel="Add paragraph"
                    itemName="paragraph"
                    renderItem={(p, setP, j) => <TextArea className="a-input" aria-label={`Section ${i + 1} paragraph ${j + 1}`} value={p} onChange={(e) => setP(e.target.value)} placeholder="Paragraph" />}
                  />
                  <p className="a-mini-label">Checklist (optional)</p>
                  <ListEditor
                    compact
                    items={s.list}
                    onChange={(list) => setS({ ...s, list })}
                    newItem=""
                    addLabel="Add checklist item"
                    itemName="checklist item"
                    renderItem={(item, setItem, j) => <input className="a-input" aria-label={`Section ${i + 1} checklist item ${j + 1}`} value={item} onChange={(e) => setItem(e.target.value)} placeholder="Checklist item" />}
                  />
                </div>
              )}
            />
          </Panel>

          <Panel id="faqs" title="Frequently asked questions" subtitle="Real questions customers ask about this route.">
            <ListEditor
              items={draft.faqs}
              onChange={(faqs) => set({ faqs })}
              newItem={{ q: '', a: '' }}
              addLabel="Add question"
              itemName="question"
              renderItem={(f, setF, i) => (
                <div className="a-faq">
                  <input className="a-input strong" aria-label={`Question ${i + 1}`} placeholder="Question" value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} />
                  <TextArea className="a-input" aria-label={`Answer ${i + 1}`} placeholder="Answer" value={f.a} onChange={(e) => setF({ ...f, a: e.target.value })} />
                </div>
              )}
            />
          </Panel>

          {!isNew && (
            <section className="a-danger">
              <div>
                <h2>Delete this guide</h2>
                <p>Removes the page from the website. To take it down only for a while, switch it to Hidden instead.</p>
              </div>
              <button type="button" className="a-btn danger" onClick={() => setConfirm('delete')} disabled={saving}><Svg name="trash" /> Delete guide</button>
            </section>
          )}
        </div>

        <PreviewPane data={previewData} device={device} setDevice={setDevice} />
      </div>

      {confirm === 'leave' && (
        <Confirm title="Leave without publishing?" confirmLabel="Discard changes" danger onConfirm={onBack} onCancel={() => setConfirm(null)}>
          <p>Your changes to this guide have not been published and will be lost.</p>
        </Confirm>
      )}
      {confirm === 'delete' && (
        <Confirm title="Delete this guide?" confirmLabel="Delete guide" danger onConfirm={remove} onCancel={() => setConfirm(null)}>
          <p><strong>{draft.h1}</strong> will be removed from the website. Its page address will stop working.</p>
        </Confirm>
      )}
    </div>
  );
}
