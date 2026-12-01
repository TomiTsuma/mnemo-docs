import { useParams, Navigate, useLocation } from 'react-router-dom';
import SQLDocLayout from '../../components/docs/SQLDocLayout';
import CodeBlock from '../../components/docs/CodeBlock';
import Callout from '../../components/docs/Callout';
import DocTable from '../../components/docs/DocTable';
import IllustrationFrame from '../../components/docs/IllustrationFrame';
import BlueprintImage from '../../components/docs/BlueprintImage';
import { sqlPages } from '../../content/sql/pages';
import { getAdjacentPages } from '../../content/sql/navigation';
import { getIllustration } from '../../components/illustrations/sql';

function renderBlock(block, index) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p key={index} className="font-body-md text-on-surface-variant mb-4 leading-relaxed">
          {block.text}
        </p>
      );
    case 'list':
      return (
        <ul key={index} className="list-disc pl-6 mb-6 space-y-2 font-body-md text-on-surface-variant">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case 'ordered-list':
      return (
        <ol key={index} className="list-decimal pl-6 mb-6 space-y-2 font-body-md text-on-surface-variant">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case 'code':
      return (
        <CodeBlock
          key={index}
          language={block.language}
          title={block.title}
          code={block.code}
        />
      );
    case 'table':
      return <DocTable key={index} headers={block.headers} rows={block.rows} />;
    case 'callout':
      return (
        <Callout key={index} type={block.calloutType} title={block.title}>
          {block.text}
        </Callout>
      );
    case 'image':
      return (
        <figure key={index} className="mb-10">
          <img
            src={block.src}
            alt={block.alt}
            className="w-full rounded-xl border border-outline-variant"
          />
          {block.caption && (
            <figcaption className="mt-2 text-center font-label-caps text-label-caps text-outline">
              {block.caption}
            </figcaption>
          )}
        </figure>
      );
    default:
      return null;
  }
}

export default function SQLDocPage({ slug: slugProp }) {
  const { '*': sectionPath } = useParams();
  const location = useLocation();
  const slug =
    slugProp ||
    (sectionPath && sectionPath.length > 0 ? sectionPath : null) ||
    (location.pathname === '/sql-reference' ? 'overview' : location.pathname.replace(/^\/sql-reference\/?/, '')) ||
    'overview';
  const page = sqlPages[slug];

  if (!page) {
    return <Navigate to="/sql-reference" replace />;
  }

  const { prev, next } = getAdjacentPages(slug);

  return (
    <SQLDocLayout
      badge={page.badge}
      title={page.title}
      description={page.description}
      prev={prev}
      next={next}
    >
      {page.heroImage && (
        <BlueprintImage
          src={page.heroImage}
          alt={page.heroImageAlt}
          caption={page.heroImageCaption}
        />
      )}

      {page.sectionIllustration && (
        <BlueprintImage
          src={page.sectionIllustration}
          alt={page.sectionIllustrationAlt}
          caption={page.sectionIllustrationCaption}
        />
      )}

      {page.illustration && (() => {
        const Illustration = getIllustration(page.illustration);
        return Illustration ? (
          <IllustrationFrame
            title={page.illustrationTitle}
            subtitle={page.illustrationSubtitle}
          >
            <Illustration />
          </IllustrationFrame>
        ) : null;
      })()}

      {page.sections.map((sectionItem, i) => (
        <section key={i} className="mb-16" id={sectionItem.title.toLowerCase().replace(/\s+/g, '-')}>
          <h2 className="font-headline-md text-headline-md text-on-surface mb-4 pb-2 border-b border-outline-variant">
            {sectionItem.title}
          </h2>
          {sectionItem.content.map((block, j) => renderBlock(block, `${i}-${j}`))}
        </section>
      ))}
    </SQLDocLayout>
  );
}
