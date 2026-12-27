import { BlogIndex, GuidePage, LatestPosts, PostPage } from './components/Blog.jsx';
import Enquiry from './components/Enquiry.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Services from './components/Services.jsx';
import { Areas, Closing, Faq, Footer, Intercity, Intro, MobileBar, Process, Quotation } from './components/Sections.jsx';
import { RootContext, rootPrefix } from './pages.js';
import useEnquiry from './useEnquiry.js';

function HomePage() {
  const { enquiry, update, goToEnquiry, startEnquiry } = useEnquiry();
  return (
    <>
      <Hero enquiry={enquiry} update={update} goToEnquiry={goToEnquiry} />
      <Intro />
      <Services startEnquiry={startEnquiry} />
      <Quotation />
      <Intercity startEnquiry={startEnquiry} />
      <Process />
      <Areas startEnquiry={startEnquiry} />
      <Enquiry enquiry={enquiry} update={update} />
      <Faq />
      <LatestPosts />
      <Closing />
    </>
  );
}

export default function App({ page }) {
  return (
    <RootContext.Provider value={rootPrefix(page.path)}>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        {page.type === 'home' && <HomePage />}
        {page.type === 'blog' && <BlogIndex />}
        {page.type === 'guide' && <GuidePage guide={page.guide} />}
        {page.type === 'post' && <PostPage post={page.post} />}
      </main>
      <Footer />
      <MobileBar />
    </RootContext.Provider>
  );
}
