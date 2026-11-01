import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { findGuide, GUIDES } from '@/lib/guides';
import { formatDate } from '@/lib/format';

const SITE_URL = 'https://tbzonline.com';

/** Built once at deploy; the guides live in code. */
export function generateStaticParams() {
  return GUIDES.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<'/guides/[slug]'>): Promise<Metadata> {
  const guide = findGuide((await params).slug);
  if (!guide) return {};
  return {
    title: `${guide.title} | TBZ Online`,
    description: guide.description,
    alternates: { canonical: `/guides/${guide.slug}` },
    openGraph: {
      type: 'article',
      title: guide.title,
      description: guide.description,
      url: `/guides/${guide.slug}`,
      publishedTime: guide.published,
    },
  };
}

export default async function GuidePage({
  params,
}: PageProps<'/guides/[slug]'>) {
  const guide = findGuide((await params).slug);
  if (!guide) notFound();

  // Article and breadcrumb data, so search results can show the date and
  // the path (Home › Style guides › …).
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: guide.title,
      description: guide.description,
      datePublished: guide.published,
      dateModified: guide.published,
      author: { '@type': 'Organization', name: 'TBZ Online', url: SITE_URL },
      publisher: {
        '@type': 'Organization',
        name: 'TBZ Online',
        logo: { '@type': 'ImageObject', url: `${SITE_URL}/logo-mark.png` },
      },
      mainEntityOfPage: `${SITE_URL}/guides/${guide.slug}`,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Style guides',
          item: `${SITE_URL}/guides`,
        },
        { '@type': 'ListItem', position: 3, name: guide.title },
      ],
    },
  ];
  const others = GUIDES.filter((item) => item.slug !== guide.slug);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-5 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c'),
        }}
      />
      <nav className="text-xs text-ink-muted">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>{' '}
        /{' '}
        <Link href="/guides" className="hover:text-ink">
          Style guides
        </Link>
      </nav>

      <article className="mt-4">
        <h1 className="font-display text-3xl leading-tight sm:text-4xl">
          {guide.title}
        </h1>
        <p className="mt-3 text-xs text-ink-muted">
          TBZ Online · {formatDate(guide.published)}
        </p>
        <p className="mt-6 text-base leading-relaxed text-ink-soft">
          {guide.intro}
        </p>

        {guide.sections.map((section) => (
          <section key={section.heading} className="mt-10">
            <h2 className="font-display text-2xl">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-3 text-sm leading-relaxed text-ink-soft sm:text-base"
              >
                {paragraph}
              </p>
            ))}
            {section.links?.length ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {section.links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="border border-border-subtle px-3 py-1.5 text-xs font-semibold tracking-[0.12em] text-accent-ink uppercase hover:border-accent-ink"
                  >
                    {link.label} →
                  </Link>
                ))}
              </div>
            ) : null}
          </section>
        ))}
      </article>

      <aside className="mt-14 border-t border-border-subtle pt-8">
        <h2 className="text-xs font-semibold tracking-[0.16em] text-ink-muted uppercase">
          More style guides
        </h2>
        <ul className="mt-4 flex flex-col gap-3">
          {others.map((item) => (
            <li key={item.slug}>
              <Link
                href={`/guides/${item.slug}`}
                className="font-display text-lg hover:text-accent-ink"
              >
                {item.title}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
    </main>
  );
}
