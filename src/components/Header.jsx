import { useEffect, useState } from 'react';
import logo from '../assets/img/logo-green.png';
import { business, navLinks, telLink } from '../content.js';
import { useRoot } from '../pages.js';
import Icon from './Icon.jsx';

export default function Header() {
  const [open, setOpen] = useState(false);
  const root = useRoot();

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="header">
      <div className="wrap header-row">
        <a className="brand" href={root ? root : '#top'} aria-label={root ? 'Green World Relocators home' : 'Green World Relocators, back to top'}>
          <img src={logo} alt="" width="480" height="178" />
          <span>Green World<br />Relocators</span>
        </a>
        <nav id="site-nav" className={open ? 'nav is-open' : 'nav'} aria-label="Main">
          {navLinks.map(([label, href]) => (
            <a key={href} href={root + href} onClick={() => setOpen(false)}>{label}</a>
          ))}
        </nav>
        <a className="btn btn-green header-call" href={telLink}>
          <Icon name="phone" />
          {business.phone}
        </a>
        <button type="button" className="menu-btn" aria-expanded={open} aria-controls="site-nav" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <Icon name={open ? 'close' : 'menu'} />
        </button>
      </div>
    </header>
  );
}
