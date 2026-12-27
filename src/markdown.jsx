// A small Markdown renderer for blog articles. Supports:
//   ## Heading, ### Subheading, paragraphs, - bullet lists, 1. numbered lists,
//   > quotes, **bold**, *italic* and [links](https://example.com).
// It builds React elements (never raw HTML), so article text cannot inject code.
import Icon from './components/Icon.jsx';

export const headingId = (text) =>
  String(text).toLowerCase().replace(/[*_[\]()]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const safeHref = (href) => (/^(https?:|mailto:|tel:|\/|#|\.\.?\/)/i.test(href) ? href : null);

function inline(text) {
  const out = [];
  const re = /\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\(([^)\s]+)\)/g;
  let last = 0;
  let m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = out.length;
    if (m[1]) out.push(<strong key={key}>{m[1]}</strong>);
    else if (m[2]) out.push(<em key={key}>{m[2]}</em>);
    else {
      const href = safeHref(m[4]);
      const external = /^https?:/i.test(m[4]);
      out.push(href ? <a key={key} href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })}>{m[3]}</a> : m[3]);
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function parseMarkdown(text) {
  const blocks = [];
  let para = [];
  let list = null;
  let quote = [];
  const flush = () => {
    if (para.length) blocks.push({ type: 'p', text: para.join(' ') });
    if (list) blocks.push(list);
    if (quote.length) blocks.push({ type: 'quote', text: quote.join(' ') });
    para = [];
    list = null;
    quote = [];
  };
  for (const raw of String(text).replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trim();
    let m;
    if (!line) flush();
    else if ((m = /^(#{1,3})\s+(.+)$/.exec(line))) {
      flush();
      blocks.push({ type: m[1].length === 3 ? 'h3' : 'h2', text: m[2] });
    } else if ((m = /^[-*•]\s+(.+)$/.exec(line))) {
      if (list?.type !== 'ul') flush();
      list ??= { type: 'ul', items: [] };
      list.items.push(m[1]);
    } else if ((m = /^\d+[.)]\s+(.+)$/.exec(line))) {
      if (list?.type !== 'ol') flush();
      list ??= { type: 'ol', items: [] };
      list.items.push(m[1]);
    } else if ((m = /^>\s?(.*)$/.exec(line))) {
      if (!quote.length) flush();
      quote.push(m[1]);
    } else {
      if (list || quote.length) flush();
      para.push(line);
    }
  }
  flush();
  return blocks;
}

export const outline = (text) => parseMarkdown(text).filter((b) => b.type === 'h2').map((b) => ({ id: headingId(b.text), text: b.text.replace(/[*_]/g, '') }));

export default function Markdown({ text }) {
  return parseMarkdown(text).map((b, i) => {
    if (b.type === 'h2') return <h2 key={i} id={headingId(b.text)}>{inline(b.text)}</h2>;
    if (b.type === 'h3') return <h3 key={i}>{inline(b.text)}</h3>;
    if (b.type === 'quote') return <blockquote key={i}>{inline(b.text)}</blockquote>;
    if (b.type === 'ul') return <ul key={i}>{b.items.map((t, j) => <li key={j}><Icon name="check" /><span>{inline(t)}</span></li>)}</ul>;
    if (b.type === 'ol') return <ol key={i} className="steps-list">{b.items.map((t, j) => <li key={j}><span className="num" aria-hidden="true">{j + 1}</span><span>{inline(t)}</span></li>)}</ol>;
    return <p key={i}>{inline(b.text)}</p>;
  });
}
