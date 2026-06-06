import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import IsometricCard from '../components/illustrations/IsometricCard';

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden dot-grid">
        <div className="max-w-container-max mx-auto px-margin-desktop w-full grid grid-cols-1 md:grid-cols-2 gap-margin-desktop items-center">
          <div className="z-10 py-margin-desktop">
            <span className="font-label-caps text-label-caps text-secondary mb-4 block">HIGH-PERFORMANCE ANALYTICAL ENGINE</span>
            <h1 className="font-display-lg text-display-lg text-on-surface mb-6 max-w-[500px]">
              The Foundation for Extreme Analytics
            </h1>
            <p className="font-body-lg text-body-lg text-on-surface-variant mb-10 max-w-[480px]">
              A scratch-built analytical database architecture designed for nanosecond latency and petabyte-scale throughput. Engineered without legacy compromises.
            </p>
            <div className="flex items-center gap-base">
              <Link to="/getting-started" className="bg-primary text-on-primary font-label-caps text-label-caps px-8 py-4 rounded-lg hover:opacity-90 transition-all flex items-center gap-2 group">
                Get Started
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
              <Link to="/architecture" className="border border-outline text-primary font-label-caps text-label-caps px-8 py-4 rounded-lg hover:bg-surface-container-low transition-colors">
                Technical Whitepaper
              </Link>
            </div>
          </div>
          <div className="relative hidden md:block">
            <div className="absolute inset-0 bg-primary/5 blur-3xl rounded-full"></div>
            <IsometricCard className="relative border border-outline-variant bg-surface p-base rounded-xl shadow-2xl overflow-hidden">
              <div className="bg-surface-container-lowest p-8 rounded-lg">
                <svg className="w-full h-auto" viewBox="0 0 400 300">
                  <defs>
                    <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" style={{stopColor:'#00328a',stopOpacity:0.1}} />
                      <stop offset="100%" style={{stopColor:'#00328a',stopOpacity:0.3}} />
                    </linearGradient>
                  </defs>
                  {/* Base platform */}
                  <path d="M50 200 L200 150 L350 200 L200 250 Z" fill="url(#grad1)" stroke="#00328a" strokeWidth="2"/>
                  <path d="M50 200 L50 220 L200 270 L200 250" fill="url(#grad1)" stroke="#00328a" strokeWidth="2"/>
                  <path d="M350 200 L350 220 L200 270 L200 250" fill="url(#grad1)" stroke="#00328a" strokeWidth="2"/>
                  {/* Top layer - Query Engine */}
                  <path d="M100 120 L200 80 L300 120 L200 160 Z" fill="#dbe1ff" stroke="#00328a" strokeWidth="2"/>
                  <path d="M100 120 L100 140 L200 180 L200 160" fill="#dbe1ff" stroke="#00328a" strokeWidth="2"/>
                  <path d="M300 120 L300 140 L200 180 L200 160" fill="#dbe1ff" stroke="#00328a" strokeWidth="2"/>
                  {/* Connection lines */}
                  <line x1="200" y1="160" x2="200" y2="200" stroke="#00328a" strokeWidth="2" strokeDasharray="5,5"/>
                  <circle cx="200" cy="180" r="5" fill="#00328a"/>
                  {/* Labels */}
                  <text x="200" y="130" textAnchor="middle" fill="#00328a" fontSize="12" fontWeight="bold" fontFamily="Nunito">QUERY ENGINE</text>
                  <text x="200" y="220" textAnchor="middle" fill="#00328a" fontSize="12" fontWeight="bold" fontFamily="Nunito">STORAGE LAYER</text>
                </svg>
              </div>
              <div className="absolute top-4 right-4 bg-primary text-on-primary font-label-caps text-label-caps py-2 px-4 rounded shadow-lg z-10">
                v0.0.1 Stable
              </div>
            </IsometricCard>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-margin-desktop bg-surface-container-lowest border-y border-outline-variant">
        <div className="max-w-container-max mx-auto px-margin-desktop">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16">
            <div>
              <h2 className="font-headline-md text-headline-md text-on-surface mb-2">Engineered for Precision</h2>
              <p className="font-body-md text-body-md text-on-surface-variant">Three pillars of scratch-built performance.</p>
            </div>
            <div className="mt-4 md:mt-0 bg-surface-container p-base rounded border border-outline-variant flex items-center gap-4">
              <span className="font-label-caps text-label-caps opacity-60">BUILT WITH</span>
              <div className="flex gap-4">
                <span className="font-label-caps text-label-caps font-bold">C++</span>
                <span className="font-label-caps text-label-caps font-bold">RUST</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter">
            <motion.div 
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">speed</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Scratch-Built Performance</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Every line of code is optimized for modern CPU architectures, utilizing SIMD instructions and zero-copy data paths for maximum throughput.
              </p>
            </motion.div>
            <motion.div 
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">hub</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Distributed by Default</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Native consensus layers ensure data consistency across global clusters without the overhead of external coordination services.
              </p>
            </motion.div>
            <motion.div 
              className="p-8 border border-outline-variant bg-surface hover:border-primary transition-colors group"
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
            >
              <div className="mb-6 w-16 h-16 flex items-center justify-center">
                <span className="material-symbols-outlined text-[48px] text-primary">cloud</span>
              </div>
              <h3 className="font-headline-sm text-headline-sm text-on-surface mb-4">Cloud-Native Storage</h3>
              <p className="font-body-md text-body-md text-on-surface-variant">
                Tiered storage architecture that treats S3 and GCS as first-class citizens, ensuring infinite scalability with local-disk performance.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 bg-primary relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 dot-grid" style={{backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)'}}></div>
        <div className="max-w-container-max mx-auto px-margin-desktop text-center relative z-10">
          <h2 className="font-display-lg text-display-lg text-on-primary mb-8">Ready to scale your decision support system?</h2>
          <div className="flex flex-col md:flex-row justify-center gap-base">
            <Link to="/getting-started" className="bg-on-primary text-primary font-label-caps text-label-caps px-10 py-5 rounded-lg hover:bg-primary-fixed-dim transition-colors">
              Deploy Finding Mnemo Now
            </Link>
            <Link to="/architecture" className="border border-on-primary/30 text-on-primary font-label-caps text-label-caps px-10 py-5 rounded-lg hover:bg-on-primary/10 transition-colors">
              View Documentation
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
