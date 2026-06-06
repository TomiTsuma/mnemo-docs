import { motion } from 'framer-motion';
import BlueprintImage from './docs/BlueprintImage';

export default function ModulePage({
  title,
  subtitle,
  description,
  sections,
  diagram,
  heroImage,
  heroImageAlt,
  heroImageCaption,
  sectionIllustration,
  sectionIllustrationAlt,
  sectionIllustrationCaption,
}) {
  const heroVisual = heroImage ? (
    <BlueprintImage
      src={heroImage}
      alt={heroImageAlt || title}
      caption={heroImageCaption}
      className="mb-0"
    />
  ) : diagram;
  return (
    <div className="max-w-[1200px] mx-auto w-full px-margin-desktop py-12">
      {/* Hero Section */}
      <motion.section 
        className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-20"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="lg:col-span-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-primary/10 border border-primary/20 rounded-full mb-6">
            <span className="w-2 h-2 rounded-full bg-primary animate-pulse"></span>
            <span className="font-label-caps text-[10px] text-primary uppercase">Core Module: Active</span>
          </div>
          <h1 className="font-display-lg text-display-lg text-on-surface mb-6">{title}</h1>
          <p className="font-body-lg text-body-lg text-on-surface-variant mb-8 leading-relaxed">
            {description}
          </p>
        </div>
        {heroVisual && (
          <div className="lg:col-span-7">
            {heroVisual}
          </div>
        )}
      </motion.section>

      {sectionIllustration && (
        <motion.section
          className="mb-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.15 }}
        >
          <BlueprintImage
            src={sectionIllustration}
            alt={sectionIllustrationAlt || `${title} detail`}
            caption={sectionIllustrationCaption}
          />
        </motion.section>
      )}

      {/* Content Sections */}
      {sections && sections.map((section, index) => (
        <motion.section 
          key={index}
          className="mb-20"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
        >
          {section.title && (
            <h2 className="font-headline-md text-headline-md text-on-surface mb-8">{section.title}</h2>
          )}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {section.items && section.items.map((item, itemIndex) => (
              <motion.div
                key={itemIndex}
                className={`p-8 bg-surface border border-outline-variant hover:border-primary transition-colors relative overflow-hidden group ${item.span ? 'md:col-span-2' : ''}`}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.2 }}
              >
                <div className="relative z-10">
                  {item.icon && (
                    <span className="material-symbols-outlined text-primary mb-4 text-[40px]">{item.icon}</span>
                  )}
                  <h3 className="font-headline-sm text-headline-sm text-on-surface mb-2">{item.title}</h3>
                  <p className="font-body-md text-body-md text-on-surface-variant mb-6">{item.description}</p>
                  {item.content && item.content}
                </div>
              </motion.div>
            ))}
          </div>
        </motion.section>
      ))}
    </div>
  );
}
