import logo from '../assets/img/logo-white.png';
import { guideLabel, guides } from '../blog.js';
import { areas, business, destinations, estimateChecklist, faqs, navLinks, quotationFactors, steps, telLink, whatsappLink, greeting } from '../content.js';
import { useRoot } from '../pages.js';
import { posts } from '../posts.js';
import ContactButtons from './ContactButtons.jsx';
import Icon from './Icon.jsx';
import Photo from './Photo.jsx';

export function Intro() {
  return (
    <section className="section intro">
      <div className="wrap intro-grid">
        <div>
          <h2>A move is personal. Your shifting plan should be, too.</h2>
          <p>A house move is not just a truck and a few cartons. It may mean coordinating family routines, arranging access to an apartment, handling furniture and appliances, and making sure the essentials are ready at the other end. An office move has a different set of priorities, from desks and equipment to files and work schedules.</p>
          <p>Green World Relocators gives you a direct way to discuss your moving requirements. Whether you searched for packers and movers near me, home shifting services in Madurai or a Madurai packers and movers company for an intercity move, begin by sharing the details of your relocation.</p>
        </div>
        <aside className="carton">
          <h3>Get the right estimate faster</h3>
          <p>Before requesting a quotation, keep these details handy:</p>
          <ul>
            {estimateChecklist.map((item) => <li key={item}><Icon name="check" />{item}</li>)}
          </ul>
        </aside>
      </div>
    </section>
  );
}

export function Quotation() {
  return (
    <section className="section quotation" id="quotation">
      <div className="wrap quotation-grid">
        <div>
          <h2>What goes into your moving quotation?</h2>
          <p>A realistic estimate needs more than just a city name. The cost can change according to the actual work involved.</p>
          <ul className="factors">
            {quotationFactors.map((f) => <li key={f}>{f}</li>)}
          </ul>
        </div>
        <div>
          <Photo name="appliance" sizes="(min-width: 960px) 45vw, 100vw" alt="Mover wrapping a washing machine beside GWR cartons" />
          <h2 className="h-small">Questions worth asking before you book packers and movers</h2>
          <p>Before confirming any shifting service, make sure you understand what the quotation covers. Ask about packing materials, loading, transportation, unloading, delivery expectations and any additional charges that may apply.</p>
          <p>Green World Relocators invites you to explain your move first, so the service requirements and estimate can be discussed clearly. Compare the scope of service—not just the headline price—when choosing packers and movers in Madurai.</p>
        </div>
      </div>
    </section>
  );
}

export function Intercity({ startEnquiry }) {
  return (
    <section className="intercity" id="intercity">
      <Photo name="intercity" sizes="(min-width: 960px) 50vw, 100vw" alt="Wrapped furniture and cartons ready to load for an intercity move" />
      <div className="intercity-copy">
        <h2>Relocating from Madurai to Another City?</h2>
        <p>Intercity moves need route details, an item list and a preferred schedule. Tell us your destination to discuss availability and an estimate.</p>
        <ul className="routes">
          {destinations.map((city) => (
            <li key={city}>
              <button type="button" onClick={() => startEnquiry({ from: 'Madurai', to: city })}>
                <span>Madurai</span>
                <span className="route-dash" aria-hidden="true" />
                <span className="sr-only"> to </span>
                <strong>{city}</strong>
              </button>
            </li>
          ))}
        </ul>
        <p className="route-guides">
          Route guides:{' '}
          {guides.filter((g) => g.group === 'city' || g.group === 'state').map((g, i) => (
            <span key={g.slug}>{i > 0 && ', '}<a href={`blog/${g.slug}/`}>{g.place}</a></span>
          ))}
        </p>
        <a className="btn btn-green" href={telLink}><Icon name="phone" />Call for Intercity Moving Enquiry</a>
      </div>
    </section>
  );
}

export function Process() {
  return (
    <section className="section" id="process">
      <div className="wrap">
        <div className="section-head">
          <h2>How to Arrange Your Move with Green World Relocators</h2>
          <p>From the first call to the moving schedule, begin with clear information.</p>
        </div>
        <ol className="steps">
          {steps.map((s, i) => (
            <li key={s.title}>
              <span className="step-no" aria-hidden="true">{i + 1}</span>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Areas({ startEnquiry }) {
  return (
    <section className="section areas" id="areas">
      <div className="wrap areas-grid">
        <div>
          <h2>Packers and Movers Across Madurai</h2>
          <p>Moving from or to one of these areas? Share your exact street or locality to check service availability.</p>
          <p className="small">Locality names are indicative. Confirm availability for your precise pickup and delivery address.</p>
          <a className="text-link" href="blog/local-house-shifting-in-madurai/">Read the local shifting guide for Madurai <Icon name="arrow" /></a>
        </div>
        <ul className="area-list">
          {areas.map((a) => (
            <li key={a}>
              <button type="button" aria-label={`Enquire about moving from ${a}`} onClick={() => startEnquiry({ from: `${a}, Madurai` })}>{a}</button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Faq() {
  return (
    <section className="section" id="faq">
      <div className="wrap faq-grid">
        <div>
          <h2>Frequently Asked Questions – Packers and Movers in Madurai</h2>
          <p>Useful information to help you plan your house shifting or relocation enquiry.</p>
        </div>
        <div>
          {faqs.map(({ q, a }, i) => (
            <details key={q} open={i === 0}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="closing">
      <Photo name="customer" sizes="(min-width: 960px) 55vw, 100vw" alt="A family standing with two movers beside a loaded truck" />
      <div className="closing-copy">
        <h2>One move. A hundred little details. Start with one call.</h2>
        <p>Speak to Green World Relocators about your Madurai shifting requirements and request a quotation.</p>
        <ContactButtons onDark />
      </div>
    </section>
  );
}

export function Footer() {
  const root = useRoot();
  const routes = guides.filter((g) => g.group === 'city' || g.group === 'state');
  const more = guides.filter((g) => g.group === 'local' || g.group === 'service');
  const link = (slug) => `${root}blog/${slug}/`;
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <a href={root || './'} aria-label="Green World Relocators home">
              <img src={logo} alt="GWR" width="480" height="178" loading="lazy" />
            </a>
            <p className="footer-name">Green World Relocators</p>
            <p>Packers and movers in Madurai for house shifting, office relocation and moves to other cities.</p>
            <div className="footer-actions">
              <a className="footer-btn call" href={telLink}><Icon name="phone" />Call {business.phone}</a>
              <a className="footer-btn" href={whatsappLink(greeting)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" />WhatsApp us</a>
            </div>
          </div>

          <nav className="footer-col" aria-label="Quick links">
            <h2>Quick links</h2>
            <ul>
              {navLinks.map(([label, href]) => <li key={href}><a href={root + href}>{label}</a></li>)}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Route guides">
            <h2>Route guides</h2>
            <ul>
              {routes.map((g) => <li key={g.slug}><a href={link(g.slug)}>{guideLabel(g)}</a></li>)}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Moving services">
            <h2>Moving services</h2>
            <ul>
              {more.map((g) => <li key={g.slug}><a href={link(g.slug)}>{guideLabel(g)}</a></li>)}
            </ul>
          </nav>

          <nav className="footer-col" aria-label="Latest articles">
            <h2>Latest articles</h2>
            <ul>
              {posts.slice(0, 4).map((p) => <li key={p.slug}><a href={link(p.slug)}>{p.title.split(':')[0]}</a></li>)}
              <li><a className="footer-more" href={`${root}blog/`}>All articles and guides <Icon name="arrow" /></a></li>
            </ul>
          </nav>
        </div>

        <div className="footer-bottom">
          <p>© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Green World Relocators. Packers and Movers in Madurai, Tamil Nadu.</p>
          <ul>
            <li><a href={`${root}blog/`}>Blog</a></li>
            <li><a href={`${root}sitemap.xml`}>Sitemap</a></li>
            <li><a href="#top">Back to top ↑</a></li>
          </ul>
        </div>
      </div>
    </footer>
  );
}

export function MobileBar() {
  return (
    <div className="mobile-bar">
      <a href={telLink}><Icon name="phone" />Call now</a>
      <a href={whatsappLink(greeting)} target="_blank" rel="noopener noreferrer"><Icon name="whatsapp" />WhatsApp</a>
    </div>
  );
}
