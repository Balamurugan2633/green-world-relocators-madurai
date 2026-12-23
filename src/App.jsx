import { useState } from 'react';
import Enquiry from './components/Enquiry.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import { Areas, Closing, Faq, Footer, Intercity, Intro, MobileBar, Process, Quotation } from './components/Sections.jsx';

const emptyEnquiry = { name: '', mobile: '', from: '', to: '', shifting: '', date: '', notes: '' };

export default function App() {
  // Shared so the hero route form, services, cities and areas can prefill the enquiry.
  const [enquiry, setEnquiry] = useState(emptyEnquiry);
  const update = (changes) => setEnquiry((current) => ({ ...current, ...changes }));

  const goToEnquiry = () => {
    document.getElementById('enquiry').scrollIntoView();
    document.getElementById('name').focus({ preventScroll: true });
  };
  const startEnquiry = (changes) => {
    update(changes);
    goToEnquiry();
  };

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero enquiry={enquiry} update={update} goToEnquiry={goToEnquiry} />
        <Intro />
        <Services startEnquiry={startEnquiry} />
        <Quotation />
        <Intercity startEnquiry={startEnquiry} />
        <Process />
        <Areas startEnquiry={startEnquiry} />
        <Enquiry enquiry={enquiry} update={update} />
        <Faq />
        <Closing />
      </main>
      <Footer />
      <MobileBar />
    </>
  );
}
