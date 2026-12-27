import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { Locale } from 'next-intl';
import { LEGAL_DOCUMENTS } from '../legal-documents';

type Props = { params: Promise<{ locale: Locale; document: string }> };

async function read({ params }: Props) {
  const { locale, document } = await params;
  // Own keys only: `/legal/constructor` is not a document.
  if (!Object.hasOwn(LEGAL_DOCUMENTS[locale], document)) notFound();
  return LEGAL_DOCUMENTS[locale][document];
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  return { title: (await read(props)).title };
}

export default async function LegalPage(props: Readonly<Props>) {
  const { title, sections } = await read(props);

  return (
    <article className="mx-auto max-w-3xl space-y-8 px-4 py-10 sm:px-6">
      <h1 className="font-heading text-3xl font-bold">{title}</h1>
      {sections.map(({ heading, paragraphs }) => (
        <section key={heading} className="space-y-3">
          <h2 className="font-heading text-xl font-semibold">{heading}</h2>
          {paragraphs.map((paragraph) => (
            <p key={paragraph} className="leading-7 text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </section>
      ))}
    </article>
  );
}
