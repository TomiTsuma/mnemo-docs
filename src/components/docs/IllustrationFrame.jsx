export default function IllustrationFrame({ title, subtitle, children }) {
  return (
    <section className="mb-16 py-12 px-8 bg-surface-container-lowest border border-outline-variant rounded-xl dot-grid">
      {(title || subtitle) && (
        <div className="mb-10 text-center">
          {title && (
            <h3 className="font-headline-sm text-headline-sm text-on-surface">{title}</h3>
          )}
          {subtitle && (
            <p className="text-on-surface-variant font-label-caps text-label-caps mt-1">{subtitle}</p>
          )}
        </div>
      )}
      <div className="relative min-h-[320px] flex items-center justify-center">
        {children}
      </div>
    </section>
  );
}
