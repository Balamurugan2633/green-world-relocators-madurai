import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App.jsx';
import { business, faqs } from './content.js';

export const render = () =>
  renderToString(
    <StrictMode>
      <App />
    </StrictMode>,
  );

export const structuredData = () => ({
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'MovingCompany',
      name: business.name,
      url: business.url,
      telephone: `+${business.whatsapp}`,
      image: `${business.url}og-image.jpg`,
      areaServed: { '@type': 'City', name: 'Madurai' },
    },
    {
      '@type': 'FAQPage',
      mainEntity: faqs.map(({ q, a }) => ({
        '@type': 'Question',
        name: q,
        acceptedAnswer: { '@type': 'Answer', text: a },
      })),
    },
  ],
});
