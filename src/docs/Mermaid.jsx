import { useEffect, useId, useState } from 'react';

// Mermaid is large (about 1 MB), so it is imported only when a page actually contains a diagram.
export default function Mermaid({ chart }) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const [svg, setSvg] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    import('mermaid').then(async ({ default: mermaid }) => {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: 'strict',
        theme: 'base',
        themeVariables: {
          fontFamily: 'Nunito, sans-serif',
          primaryColor: '#dbe1ff',
          primaryBorderColor: '#00328a',
          primaryTextColor: '#1b1b1c',
          lineColor: '#434653',
        },
      });
      try {
        const { svg: rendered } = await mermaid.render(id, chart);
        if (!cancelled) setSvg(rendered);
      } catch (e) {
        if (!cancelled) setError(String(e.message ?? e));
      }
    });
    return () => { cancelled = true; };
  }, [chart, id]);

  if (error) {
    return (
      <pre className="my-6 p-4 border border-error text-error text-sm overflow-x-auto">Diagram error: {error}</pre>
    );
  }
  return (
    <div
      className="my-6 p-4 border border-outline-variant rounded bg-surface-container-lowest overflow-x-auto flex justify-center"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
