import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function FeatureCard({ icon, title, description, link, linkText, className = '' }) {
  return (
    <motion.div
      className={`group relative bg-surface-container border border-outline-variant p-8 transition-all hover:border-primary overflow-hidden ${className}`}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
    >
      <div className="relative z-10">
        <div className="mb-4 h-12 w-12 text-primary">
          <span className="material-symbols-outlined text-[48px]">{icon}</span>
        </div>
        <h3 className="font-headline-sm text-headline-sm mb-2">{title}</h3>
        <p className="text-on-surface-variant mb-6 font-body-md">{description}</p>
        {link && (
          <Link 
            to={link}
            className="text-primary font-label-caps text-label-caps flex items-center gap-2 group-hover:gap-4 transition-all"
          >
            {linkText || 'EXPLORE'} <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
