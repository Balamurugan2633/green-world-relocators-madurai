import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { business, faqs } from './content.js';
import { pageUrl, pages } from './pages.js';

export { pages, pageUrl };

export const render = (page) =>
  renderToString(
    <StrictMode>
      <App page={page} />
    </StrictMode>,
  );

const faqPage = (items) => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({
    '@type': 'Question',
    name: q,
    acceptedAnswer: { '@type': 'Answer', text: a },
  })),
});

const company = {
  '@type': 'MovingCompany',
  '@id': `${business.url}#company`,
  name: business.name,
  url: business.url,
  telephone: `+${business.whatsapp}`,
  image: `${business.url}og-image.jpg`,
  areaServed: { '@type': 'City', name: 'Madurai' },
};

const breadcrumbs = (items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
});

export const structuredData = (page) => {
  const blogUrl = `${business.url}blog/`;
  if (page.type === 'home') return { '@context': 'https://schema.org', '@graph': [company, faqPage(faqs)] };
  if (page.type === 'blog') {
    return { '@context': 'https://schema.org', '@graph': [company, breadcrumbs([['Home', business.url], ['Blog', blogUrl]])] };
  }
  const { guide } = page;
  return {
    '@context': 'https://schema.org',
    '@graph': [
      company,
      {
        '@type': 'Article',
        headline: guide.h1,
        description: guide.description,
        url: pageUrl(page),
        image: `${business.url}og-image.jpg`,
        author: { '@id': `${business.url}#company` },
        publisher: { '@id': `${business.url}#company` },
      },
      breadcrumbs([['Home', business.url], ['Blog', blogUrl], [guide.h1, pageUrl(page)]]),
      faqPage(guide.faqs),
    ],
  };
};
