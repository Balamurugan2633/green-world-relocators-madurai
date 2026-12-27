// Moving guides shown under /blog/. Each guide is one JSON file in content/guides/,
// edited through the admin panel at /admin (or by hand). Each becomes its own page.
// Keep every guide genuinely different: search engines ignore pages where only
// the city name changes.

export const guideGroups = [
  { key: 'city', title: 'Moving from Madurai to another city' },
  { key: 'state', title: 'Moving from Madurai to another state or region' },
  { key: 'local', title: 'Moving within Madurai' },
  { key: 'service', title: 'Moving services in Madurai' },
];

const files = import.meta.glob('../content/guides/*.json', { eager: true, import: 'default' });

export const slugify = (s) => String(s).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Fills gaps so a half-finished guide from the admin panel cannot break the build.
export const normaliseGuide = (g, file = 'new.json') => {
  const place = g.place || 'Madurai';
  const h1 = g.h1 || `Packers and Movers from Madurai to ${place}`;
  return {
    ...g,
    slug: slugify(g.slug || file.split('/').pop().replace(/\.json$/, '')),
    group: guideGroups.some((x) => x.key === g.group) ? g.group : 'city',
    place,
    to: g.to ?? place,
    h1,
    metaTitle: g.metaTitle || `${h1} | Green World Relocators`,
    description: g.description || g.summary || '',
    summary: g.summary || '',
    image: g.image || 'intercity',
    imageAlt: g.imageAlt || '',
    facts: (g.facts ?? []).filter((f) => f?.label && f?.value),
    intro: (g.intro ?? []).filter(Boolean),
    sections: (g.sections ?? []).filter((s) => s?.h),
    faqs: (g.faqs ?? []).filter((f) => f?.q && f?.a),
  };
};

export const guides = Object.entries(files)
  .map(([file, g]) => normaliseGuide(g, file))
  .filter((g) => g.published !== false)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.h1.localeCompare(b.h1));

const slugs = new Set();
for (const g of guides) {
  if (slugs.has(g.slug)) throw new Error(`Two guides use the web address "${g.slug}". Change one in the admin panel.`);
  slugs.add(g.slug);
}

export const findGuide = (slug) => guides.find((g) => g.slug === slug);

export const guideLabel = (guide) =>
  guide.group === 'service' ? guide.place : guide.group === 'local' ? `Local shifting in ${guide.place}` : `Madurai to ${guide.place}`;
