export default function Callout({ type = 'note', title, children }) {
  const styles = {
    note: { border: 'border-primary', icon: 'lightbulb', bg: 'bg-surface-container-low' },
    warning: { border: 'border-secondary', icon: 'warning', bg: 'bg-secondary-fixed/30' },
    tip: { border: 'border-primary', icon: 'tips_and_updates', bg: 'bg-primary-fixed/40' },
  };
  const style = styles[type] || styles.note;

  return (
    <div className={`p-4 border-l-4 ${style.border} ${style.bg} flex gap-4 items-start mb-6 rounded-r`}>
      <span className={`material-symbols-outlined ${type === 'warning' ? 'text-secondary' : 'text-primary'}`}>
        {style.icon}
      </span>
      <div>
        {title && <p className="font-bold text-on-surface mb-1">{title}</p>}
        <div className="text-on-surface-variant font-body-md [&>p]:my-0 [&>p+p]:mt-2 [&>*:last-child]:mb-0">{children}</div>
      </div>
    </div>
  );
}
