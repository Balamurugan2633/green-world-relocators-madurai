import { guideGroups, guideLabel, guides } from '../blog.js';
import { useRoot } from '../pages.js';
import useEnquiry from '../useEnquiry.js';
import ContactButtons from './ContactButtons.jsx';
import Enquiry from './Enquiry.jsx';
import Icon from './Icon.jsx';
import Photo from './Photo.jsx';
import { Closing } from './Sections.jsx';

const routeName = (guide) =>
  guide.group === 'local' ? 'within Madurai' : `from Madurai to ${guide.place === 'Tamil Nadu' ? 'another town in Tamil Nadu' : guide.place}`;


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

export function BlogIndex() {
  return (
    <>
      <section className="page-hero">
        <div className="wrap page-hero-copy">
          <Crumbs />
          <h1>Moving Guides from Madurai</h1>
          <p>Planning a move from Madurai to another city, another state or just another neighbourhood? These guides explain what changes on each route, and what to ask before you book a moving company.</p>
        </div>
      </section>
      <section className="section">
        <div className="wrap guide-groups">
          {guideGroups.map((group) => (
            <div key={group.key}>
              <h2 className="h-small">{group.title}</h2>
              <GuideCards items={guides.filter((g) => g.group === group.key)} />
            </div>
          ))}
        </div>
      </section>
      <Closing />
    </>
  );
}

export function GuidePage({ guide }) {
  const { enquiry, update } = useEnquiry({ from: 'Madurai', to: guide.to });
  const message = `Hello Green World Relocators, I am planning a move ${routeName(guide)} and would like a quotation.`;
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
            <h2>Route at a glance</h2>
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
            <p>Share both addresses, your house size and preferred date with Green World Relocators.</p>
            <ContactButtons message={message} />
            <a className="text-link" href="#enquiry">Fill the enquiry form <Icon name="arrow" /></a>
          </aside>
        </div>
      </section>

      <section className="section guide-faq">
        <div className="wrap faq-grid">
          <div>
            <h2>Questions about moving {routeName(guide)}</h2>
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

      <Enquiry enquiry={enquiry} update={update} title={`Request a Quotation for Moving ${routeName(guide)}`} />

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
