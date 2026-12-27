import { guideGroups, guideLabel, guides } from '../blog.js';
import Markdown, { outline } from '../markdown.jsx';
import { useRoot } from '../pages.js';
import { formatDate, posts, readingMinutes } from '../posts.js';
import useEnquiry from '../useEnquiry.js';
import ContactButtons from './ContactButtons.jsx';
import Enquiry from './Enquiry.jsx';
import Icon from './Icon.jsx';
import Photo from './Photo.jsx';
import { Closing } from './Sections.jsx';

// How a guide finishes the sentence 'planning a move …' or 'a quotation for …'.
const routeName = (guide) =>
  guide.group === 'service'
    ? `${/^[A-Z][a-z]/.test(guide.place) ? guide.place[0].toLowerCase() + guide.place.slice(1) : guide.place} in Madurai`
    : guide.group === 'local' ? 'within Madurai' : `from Madurai to ${guide.place === 'Tamil Nadu' ? 'another town in Tamil Nadu' : guide.place}`;


// A photo uploaded in the admin panel, or one of the site's built-in photos.
function GuideImage({ guide, alt, sizes, priority }) {
  const root = useRoot();
  if (guide.upload) {
    const src = /^(https?:|data:|blob:)/.test(guide.upload) ? guide.upload : root + guide.upload.replace(/^\//, '');
    return <img src={src} alt={alt} width="1344" height="768" loading={priority ? 'eager' : 'lazy'} />;
  }
  return <Photo name={guide.image} alt={alt} sizes={sizes} priority={priority} />;
}

function Crumbs({ current }) {
  const root = useRoot();
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      <ol>
        <li><a href={root || './'}>Home</a></li>
        {current ? (
          <>
            <li><a href={`${root}blog/`}>Blog</a></li>
            <li aria-current="page">{current}</li>
          </>
        ) : (
          <li aria-current="page">Blog</li>
        )}
      </ol>
    </nav>
  );
}

function GuideCards({ items }) {
  const root = useRoot();
  return (
    <ul className="guide-cards">
      {items.map((g) => (
        <li key={g.slug} className="guide-card">
          <GuideImage guide={g} alt="" sizes="(min-width: 960px) 33vw, (min-width: 620px) 50vw, 100vw" />
          <h3><a href={`${root}blog/${g.slug}/`}>{g.h1}</a></h3>
          <p>{g.summary}</p>
          <span className="text-link" aria-hidden="true">Read guide <Icon name="arrow" /></span>
        </li>
      ))}
    </ul>
  );
}

function PostCards({ items }) {
  const root = useRoot();
  return (
    <ul className="post-cards">
      {items.map((p) => (
        <li key={p.slug} className="post-card">
          <GuideImage guide={p} alt="" sizes="(min-width: 960px) 33vw, (min-width: 620px) 50vw, 100vw" />
          <p className="post-meta"><span className="post-cat">{p.category}</span> <time dateTime={p.date}>{formatDate(p.date)}</time></p>
          <h3><a href={`${root}blog/${p.slug}/`}>{p.title}</a></h3>
          <p>{p.excerpt}</p>
          <span className="text-link" aria-hidden="true">Read article <Icon name="arrow" /></span>
        </li>
      ))}
    </ul>
  );
}

// Homepage section linking to the newest articles.
export function LatestPosts() {
  const root = useRoot();
  if (!posts.length) return null;
  return (
    <section className="section latest-posts">
      <div className="wrap">
        <div className="section-head split">
          <div>
            <h2>From Our Moving Blog</h2>
            <p>Practical advice for planning, packing and budgeting your move.</p>
          </div>
          <a className="text-link" href={`${root}blog/`}>All articles and guides <Icon name="arrow" /></a>
        </div>
        <PostCards items={posts.slice(0, 3)} />
      </div>
    </section>
  );
}

export function BlogIndex() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap page-hero-copy">
          <Crumbs />
          <h1>Moving Blog</h1>
          <p>Moving tips, packing advice and route guides from Madurai. Whether you are moving across town or to another state, find out what to plan for and what to ask before you book a moving company.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap guide-groups">
          {posts.length > 0 && (
            <div>
              <h2 className="h-small">Latest articles</h2>
              <PostCards items={posts} />
            </div>
          )}
          {guideGroups.map((group) => {
            const items = guides.filter((g) => g.group === group.key);
            return items.length > 0 && (
              <div key={group.key}>
                <h2 className="h-small">{group.title}</h2>
                <GuideCards items={items} />
              </div>
            );
          })}
        </div>
      </section>
      <Closing />
    </>
  );
}

export function PostPage({ post }) {
  const { enquiry, update } = useEnquiry({ from: 'Madurai' });
  const toc = outline(post.body);
  const morePosts = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const moreGuides = guides.slice(0, 3);

  return (
    <>
      <section className="page-hero post-hero">
        <div className="wrap page-hero-copy">
          <Crumbs current={post.category} />
          <p className="post-meta on-dark">
            <span className="post-cat">{post.category}</span>
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span>{readingMinutes(post.body)} min read</span>
          </p>
          <h1>{post.title}</h1>
          {post.excerpt && <p>{post.excerpt}</p>}
        </div>
      </section>

      <section className="section">
        <div className="wrap article-grid">
          <article className="prose">
            <GuideImage guide={post} alt={post.imageAlt} priority sizes="(min-width: 960px) 60vw, 100vw" />
            <Markdown text={post.body} />
            <p className="post-updated small">
              Published {formatDate(post.date)}{post.updated && post.updated !== post.date && <> · Updated {formatDate(post.updated)}</>} by Green World Relocators
            </p>
          </article>
          <aside className="post-side">
            {toc.length >= 2 && (
              <nav className="toc" aria-label="In this article">
                <h2>In this article</h2>
                <ol>{toc.map((h) => <li key={h.id}><a href={`#${h.id}`}>{h.text}</a></li>)}</ol>
              </nav>
            )}
            <div className="side-box">
              <h2>Planning a move?</h2>
              <p>Talk to Green World Relocators about your shifting requirements and get a quotation.</p>
              <ContactButtons />
              <a className="text-link" href="#enquiry">Fill the enquiry form <Icon name="arrow" /></a>
            </div>
          </aside>
        </div>
      </section>

      <Enquiry enquiry={enquiry} update={update} title="Request a Free Moving Quotation" />

      {(morePosts.length > 0 || moreGuides.length > 0) && (
        <section className="section">
          <div className="wrap">
            <div className="section-head"><h2>Keep reading</h2></div>
            {morePosts.length > 0 && <PostCards items={morePosts} />}
            {moreGuides.length > 0 && <div className={morePosts.length ? 'more-guides' : ''}><GuideCards items={moreGuides} /></div>}
          </div>
        </section>
      )}
    </>
  );
}

export function GuidePage({ guide }) {
  const service = guide.group === 'service';
  const { enquiry, update } = useEnquiry({ from: 'Madurai', to: guide.to, ...(guide.shifting && { shifting: guide.shifting }) });
  const message = service
    ? `Hello Green World Relocators, I would like a quotation for ${routeName(guide)}.`
    : `Hello Green World Relocators, I am planning a move ${routeName(guide)} and would like a quotation.`;
  const [lead, ...intro] = guide.intro;
  const related = [...guides.filter((g) => g.group === guide.group), ...guides.filter((g) => g.group !== guide.group)]
    .filter((g) => g.slug !== guide.slug)
    .slice(0, 3);

  return (
    <>
      <section className="page-hero">
        <div className="wrap page-hero-grid">
          <div className="page-hero-copy">
            <Crumbs current={guideLabel(guide)} />
            <h1>{guide.h1}</h1>
            <p>{lead}</p>
            <ContactButtons onDark message={message} />
          </div>
          <aside className="carton route-facts">
            <h2>{service ? 'At a glance' : 'Route at a glance'}</h2>
            <dl>
              {guide.facts.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>
      </section>

      <section className="section">
        <div className="wrap article-grid">
          <article className="prose">
            <GuideImage guide={guide} alt={guide.imageAlt} priority sizes="(min-width: 960px) 60vw, 100vw" />
            {intro.map((p) => <p key={p}>{p}</p>)}
            {guide.sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.p?.map((p) => <p key={p}>{p}</p>)}
                {s.list && (
                  <ul>
                    {s.list.map((item) => <li key={item}><Icon name="check" />{item}</li>)}
                  </ul>
                )}
              </section>
            ))}
          </article>
          <aside className="side-box">
            <h2>Get a quotation for this move</h2>
            <p>{service ? 'Share your addresses, what needs to be moved and your preferred date with Green World Relocators.' : 'Share both addresses, your house size and preferred date with Green World Relocators.'}</p>
            <ContactButtons message={message} />
            <a className="text-link" href="#enquiry">Fill the enquiry form <Icon name="arrow" /></a>
          </aside>
        </div>
      </section>

      <section className="section guide-faq">
        <div className="wrap faq-grid">
          <div>
            <h2>{service ? `Questions about ${routeName(guide)}` : `Questions about moving ${routeName(guide)}`}</h2>
          </div>
          <div>
            {guide.faqs.map(({ q, a }, i) => (
              <details key={q} open={i === 0}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Enquiry enquiry={enquiry} update={update} title={service ? `Request a Quotation for ${guide.place} in Madurai` : `Request a Quotation for Moving ${routeName(guide)}`} />

      <section className="section">
        <div className="wrap">
          <div className="section-head">
            <h2>More moving guides</h2>
          </div>
          <GuideCards items={related} />
        </div>
      </section>
    </>
  );
}
