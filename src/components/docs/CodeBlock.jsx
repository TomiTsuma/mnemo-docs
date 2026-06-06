export default function CodeBlock({ language = 'SQL', code, title }) {
  const handleCopy = () => {
    navigator.clipboard?.writeText(code);
  };

  return (
    <div className="bg-[#1A1A1B] rounded overflow-hidden mb-6 border border-outline">
      <div className="flex justify-between items-center px-4 py-2 bg-surface-container-highest border-b border-outline-variant">
        <span className="text-label-caps font-label-caps text-on-surface-variant">
          {title || `${language} • EXAMPLE`}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="text-on-surface-variant hover:text-primary flex items-center gap-1 transition-colors"
        >
          <span className="material-symbols-outlined text-sm">content_copy</span>
          <span className="text-label-caps font-label-caps">Copy</span>
        </button>
      </div>
      <pre className="p-6 text-code-block font-code-block text-on-primary-container overflow-x-auto whitespace-pre-wrap">
        <code>{code}</code>
      </pre>
    </div>
  );
}
