import { useEffect, useMemo, useRef, useState } from 'react';
import { slugify } from '../blog.js';
import { outline } from '../markdown.jsx';
import { postCategories, readingMinutes } from '../posts.js';
import { POSTS_DIR, UPLOADS_DIR, textToBase64 } from './github.js';
import { GooglePreview, PhotoPicker, PreviewPane, today } from './parts.jsx';
import { Confirm, Counter, Field, Panel, Svg, TextArea } from './ui.jsx';

const blankPost = () => ({
  slug: '', published: true, title: '', date: today(), category: postCategories[0], excerpt: '',
  metaTitle: '', description: '', image: 'packing', upload: '', imageAlt: '',
  body: '## First heading\n\nStart writing here. Leave an empty line between paragraphs.\n\n- A checklist item\n- Another item\n',
});

const fromFile = (data) => ({ ...blankPost(), body: '', upload: '', ...data });

// The JSON written to content/posts/<slug>.json.
function serialise(d) {
  const t = (s) => (s ?? '').trim();
  return {
    slug: t(d.slug),
    published: d.published !== false,
    title: t(d.title),
    date: d.date,
    ...(d.updated && d.updated !== d.date && { updated: d.updated }),
    category: d.category,
    excerpt: t(d.excerpt),
    metaTitle: t(d.metaTitle),
    description: t(d.description),
    image: d.image,
    ...(t(d.upload) && { upload: t(d.upload) }),
    imageAlt: t(d.imageAlt),
    body: (d.body ?? '').replace(/\s+$/, ''),
  };
}

const words = (s) => String(s).split(/\s+/).filter(Boolean).length;

function validate(d, takenSlugs) {
  const e = {};
  if (!d.title.trim()) e.title = 'Add a title.';
  if (!d.slug.trim()) e.slug = 'Add a web address.';
  else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d.slug.trim())) e.slug = 'Use lowercase letters, numbers and single hyphens only.';
  else if (takenSlugs.has(d.slug.trim())) e.slug = 'Another article or guide already uses this web address.';
  if (!/^\d{4}-\d{2}-\d{2}$/.test(d.date ?? '')) e.date = 'Choose the publish date.';
  if (!d.excerpt.trim()) e.excerpt = 'Add a short summary.';
  if (!d.metaTitle.trim()) e.metaTitle = 'Add the title Google shows.';
  if (!d.description.trim()) e.description = 'Add the description Google shows.';
  if (words(d.body) < 50) e.body = 'Write at least 50 words. Short pages rarely rank in Google.';
  return e;
}

// Toolbar actions that insert Markdown around the selected text.
const tools = [
  { key: 'h2', label: 'Heading', title: 'Heading (##)', line: '## ' },
  { key: 'h3', label: 'Subheading', title: 'Subheading (###)', line: '### ' },
  { key: 'b', label: 'B', title: 'Bold (Ctrl+B)', wrap: ['**', '**'], fallback: 'bold text', className: 'bold' },
  { key: 'i', label: 'I', title: 'Italic (Ctrl+I)', wrap: ['*', '*'], fallback: 'italic text', className: 'italic' },
  { key: 'ul', label: '• List', title: 'Bullet list', line: '- ' },
  { key: 'ol', label: '1. List', title: 'Numbered list', line: 'n' },
  { key: 'q', label: '❝ Quote', title: 'Highlighted tip', line: '> ' },
  { key: 'a', label: 'Link', title: 'Link (Ctrl+K)', link: true },
];

function BodyEditor({ value, onChange, error }) {
  const ref = useRef(null);
  const apply = (tool) => {
    const el = ref.current;
    const { selectionStart: s, selectionEnd: e } = el;
    let next;
    let sel;
    if (tool.wrap || tool.link) {
      const text = value.slice(s, e) || (tool.link ? 'link text' : tool.fallback);
      const [before, after] = tool.link ? ['[', '](https://)'] : tool.wrap;
      next = value.slice(0, s) + before + text + after + value.slice(e);
      sel = tool.link ? [s + before.length + text.length + 2, s + before.length + text.length + 10] : [s + before.length, s + before.length + text.length];
    } else {
      const lineStart = value.lastIndexOf('\n', s - 1) + 1;
      const block = value.slice(lineStart, e);
      const lines = block.split('\n').map((l, i) => {
        const clean = l.replace(/^(#{1,3}\s|[-*]\s|\d+[.)]\s|>\s?)/, '');
        return (tool.line === 'n' ? `${i + 1}. ` : tool.line) + clean;
      });
      const replaced = lines.join('\n');
      next = value.slice(0, lineStart) + replaced + value.slice(e);
      sel = [lineStart + replaced.length, lineStart + replaced.length];
    }
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(...sel);
    });
  };
  const onKeyDown = (ev) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    const key = { b: 'b', i: 'i', k: 'a' }[ev.key.toLowerCase()];
    if (!key) return;
    ev.preventDefault();
    apply(tools.find((t) => t.key === key));
  };
  const n = words(value);
  return (
    <div className={`a-md${error ? ' has-error' : ''}`}>
      <div className="a-md-bar" role="toolbar" aria-label="Formatting">
        {tools.map((t) => (
          <button key={t.key} type="button" className={t.className} title={t.title} onClick={() => apply(t)}>{t.label}</button>
        ))}
        <span className="a-md-count">{n} words · {readingMinutes(value)} min read</span>
      </div>
      <TextArea ref={ref} className="a-md-input" value={value} onChange={(e) => onChange(e.target.value)} onKeyDown={onKeyDown} aria-label="Article text" spellCheck />
      {error ? <p className="a-error">{error}</p> : (
        <p className="a-hint">Select text and use the buttons, or type: <code>## Heading</code>, <code>**bold**</code>, <code>- list item</code>, <code>1. step</code>, <code>&gt; tip</code>, <code>[link](https://…)</code>. Leave an empty line between paragraphs.</p>
      )}
    </div>
  );
}

export default function PostEditor({ client, takenSlugs, file, photoCache, addPhoto, onBack, onSaved, onError }) {
  const isNew = !file;
  const [draft, setDraft] = useState(() => (file ? fromFile(file.data) : blankPost()));
  const [baseline, setBaseline] = useState(() => JSON.stringify(serialise(draft)));
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [slugUnlocked, setSlugUnlocked] = useState(isNew);
  const [showErrors, setShowErrors] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [device, setDevice] = useState('desktop');
  const [tab, setTab] = useState('edit');
  const [pendingPhoto, setPendingPhoto] = useState(null);

  const set = (changes) =>
    setDraft((d) => {
      const next = { ...d, ...changes };
      if (!slugTouched && 'title' in changes) next.slug = slugify(next.title).split('-').slice(0, 8).join('-');
      return next;
    });

  const errors = validate(draft, takenSlugs);
  const shownErrors = showErrors ? errors : {};
  const output = serialise(draft);
  const dirty = JSON.stringify(output) !== baseline || Boolean(pendingPhoto);
  const toc = outline(draft.body);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const uploadSrc = draft.upload && (pendingPhoto?.path === draft.upload ? pendingPhoto.dataUrl : photoCache[draft.upload] ?? draft.upload);
  const previewData = useMemo(() => ({ ...output, title: output.title || 'Your article title', upload: uploadSrc || undefined, slug: output.slug || 'new-article' }), [JSON.stringify(output), uploadSrc]); // eslint-disable-line react-hooks/exhaustive-deps

  const publish = async () => {
    setShowErrors(true);
    if (Object.keys(errors).length) {
      document.querySelector('.has-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      const data = isNew ? output : { ...output, ...(output.date !== today() && { updated: today() }) };
      const path = `${POSTS_DIR}/${data.slug}.json`;
      const renamed = file && file.path !== path;
      if ((isNew || renamed) && (await client.exists(path))) throw new Error('An article with this web address already exists. Choose a different web address.');
      if (pendingPhoto && pendingPhoto.path === data.upload) {
        await client.putFile(`${UPLOADS_DIR}/${pendingPhoto.path.split('/').pop()}`, pendingPhoto.base64, `Upload photo for article: ${data.slug}`);
        addPhoto(pendingPhoto.path, pendingPhoto.dataUrl);
      }
      const res = await client.putFile(path, textToBase64(`${JSON.stringify(data, null, 2)}\n`), `${isNew ? 'Add' : 'Update'} article: ${data.slug}`, renamed || isNew ? undefined : file.sha);
      let commit = res.commit;
      if (renamed) commit = (await client.deleteFile(file.path, file.sha, `Rename article: ${file.path} → ${path}`)).commit;
      setPendingPhoto(null);
      setDraft(fromFile(data));
      setBaseline(JSON.stringify(serialise(fromFile(data))));
      setShowErrors(false);
      onSaved({ path, sha: res.sha, data, previousPath: file?.path }, commit, isNew ? 'Article published' : data.published ? 'Changes published' : 'Saved as hidden');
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
      const { commit } = await client.deleteFile(file.path, file.sha, `Delete article: ${draft.slug}`);
      onSaved({ path: file.path, previousPath: file.path, deleted: true }, commit, 'Article deleted');
    } catch (err) {
      onError(err);
      setSaving(false);
    }
  };

  const errorCount = Object.keys(shownErrors).length;

  return (
    <div className="a-editor">
      <header className="a-editor-bar">
        <button type="button" className="a-btn ghost" onClick={() => (dirty ? setConfirm('leave') : onBack())}><Svg name="back" /> Articles</button>
        <div className="a-editor-title">
          <h1>{draft.title || (isNew ? 'New article' : 'Untitled article')}</h1>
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
        {!isNew && file.data.published !== false && (
          <a className="a-btn ghost" href={`/blog/${file.data.slug}/`} target="_blank" rel="noopener noreferrer"><Svg name="external" /> View page</a>
        )}
        <button type="button" className="a-btn primary" onClick={publish} disabled={saving || (!dirty && !isNew)}>
          {saving ? <><span className="a-spinner light" /> Publishing…</> : <><Svg name="check" /> {isNew ? 'Publish article' : 'Publish changes'}</>}
        </button>
      </header>

      <div className={`a-editor-body tab-${tab}`}>
        <div className="a-form">
          <nav className="a-jump" aria-label="Form sections">
            {[['p-article', 'Article'], ['p-details', 'Details'], ['p-google', 'Google'], ['p-photo', 'Photo']].map(([id, label]) => (
              <a key={id} href={`#${id}`} onClick={(e) => { e.preventDefault(); document.getElementById(id).scrollIntoView({ behavior: 'smooth' }); }}>{label}</a>
            ))}
          </nav>

          {errorCount > 0 && (
            <div className="a-alert" role="alert">
              <strong>{errorCount === 1 ? '1 thing needs' : `${errorCount} things need`} attention before publishing.</strong>
              <ul>{Object.values(shownErrors).map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          )}

          <Panel id="p-article" title="Article" subtitle="The title, summary and full text readers see.">
            <Field label="Title" hint="A clear title that says what the reader will learn." error={shownErrors.title}>
              {(id) => <TextArea id={id} className="a-input lg" value={draft.title} onChange={(e) => set({ title: e.target.value })} placeholder="How to …" />}
            </Field>
            <Field label="Summary" hint="Shown under the title and on the blog card. One or two sentences." error={shownErrors.excerpt} counter={<Counter value={draft.excerpt} min={70} max={180} />}>
              {(id) => <TextArea id={id} className="a-input" value={draft.excerpt} onChange={(e) => set({ excerpt: e.target.value })} />}
            </Field>
            <div className="a-field">
              <div className="a-field-top">
                <span className="a-label">Article text</span>
                {toc.length > 0 && <span className="a-hint">{toc.length} headings · shown as “In this article”</span>}
              </div>
              <BodyEditor value={draft.body} onChange={(body) => set({ body })} error={shownErrors.body} />
            </div>
          </Panel>

          <Panel id="p-details" title="Details" subtitle="Where and when the article appears.">
            <div className="a-row">
              <Field label="Category">
                {(id) => (
                  <select id={id} className="a-input" value={draft.category} onChange={(e) => set({ category: e.target.value })}>
                    {postCategories.map((c) => <option key={c}>{c}</option>)}
                  </select>
                )}
              </Field>
              <Field label="Publish date" error={shownErrors.date}>
                {(id) => <input id={id} className="a-input" type="date" value={draft.date} onChange={(e) => set({ date: e.target.value })} />}
              </Field>
            </div>
            <Field
              label="Web address"
              error={shownErrors.slug}
              hint={slugUnlocked ? 'Filled in automatically from the title. Keep it short, with the main keywords.' : 'Changing the address of a published page makes Google lose it. Only change it if you must.'}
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
          </Panel>

          <Panel
            id="p-google"
            title="Google search"
            subtitle="How this article appears in Google results."
            aside={draft.title && (!draft.metaTitle || !draft.description) && (
              <button type="button" className="a-btn soft" onClick={() => set({ metaTitle: draft.metaTitle || draft.title.slice(0, 60), description: draft.description || draft.excerpt.slice(0, 160) })}><Svg name="spark" /> Suggest</button>
            )}
          >
            <GooglePreview slug={draft.slug} title={draft.metaTitle} description={draft.description} hint="Summarise what the reader will learn." />
            <Field label="Google title" hint="Keep under about 60 characters, with the main topic first." error={shownErrors.metaTitle} counter={<Counter value={draft.metaTitle} min={30} max={60} />}>
              {(id) => <input id={id} className="a-input" value={draft.metaTitle} onChange={(e) => set({ metaTitle: e.target.value })} />}
            </Field>
            <Field label="Google description" hint="About 120–160 characters." error={shownErrors.description} counter={<Counter value={draft.description} min={120} max={160} />}>
              {(id) => <TextArea id={id} className="a-input" value={draft.description} onChange={(e) => set({ description: e.target.value })} />}
            </Field>
          </Panel>

          <Panel id="p-photo" title="Cover photo" subtitle="Shown at the top of the article and on its blog card.">
            <PhotoPicker
              image={draft.image}
              upload={draft.upload}
              uploadSrc={uploadSrc}
              onBuiltIn={(name) => { set({ image: name, upload: '' }); setPendingPhoto(null); }}
              onUpload={(photo) => { setPendingPhoto(photo); set({ upload: photo.path }); }}
            />
            <Field label="Photo description" hint="Describe the photo for Google and screen readers.">
              {(id) => <input id={id} className="a-input" value={draft.imageAlt} onChange={(e) => set({ imageAlt: e.target.value })} />}
            </Field>
          </Panel>

          {!isNew && (
            <section className="a-danger">
              <div>
                <h2>Delete this article</h2>
                <p>Removes the page from the website. To take it down only for a while, switch it to Hidden instead.</p>
              </div>
              <button type="button" className="a-btn danger" onClick={() => setConfirm('delete')} disabled={saving}><Svg name="trash" /> Delete article</button>
            </section>
          )}
        </div>

        <PreviewPane kind="post" data={previewData} device={device} setDevice={setDevice} />
      </div>

      {confirm === 'leave' && (
        <Confirm title="Leave without publishing?" confirmLabel="Discard changes" danger onConfirm={onBack} onCancel={() => setConfirm(null)}>
          <p>Your changes to this article have not been published and will be lost.</p>
        </Confirm>
      )}
      {confirm === 'delete' && (
        <Confirm title="Delete this article?" confirmLabel="Delete article" danger onConfirm={remove} onCancel={() => setConfirm(null)}>
          <p><strong>{draft.title}</strong> will be removed from the website. Its page address will stop working.</p>
        </Confirm>
      )}
    </div>
  );
}
