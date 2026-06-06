export default function BlueprintImage({ src, alt, caption, className = '' }) {
  if (!src) return null;

  return (
    <figure className={`mb-12 ${className}`}>
      <div className="relative overflow-hidden rounded-xl border border-outline-variant bg-surface-container-lowest dot-grid p-2">
        <img
          src={src}
          alt={alt}
          className="w-full rounded-lg"
        />
      </div>
      {caption && (
        <figcaption className="mt-2 text-center font-label-caps text-label-caps text-outline tracking-wide">
          {caption}
        </figcaption>
      )}
    </figure>
  );
}
