import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export default function PageBanner({ tag, title, subtitle, breadcrumb, lang = 'en' }) {
  return (
    <section
      className="relative overflow-hidden bg-gradient-to-br from-med-950 via-[#0f2b4d] to-[#11355c] text-white border-b border-white/10"
      style={{ perspective: '1200px' }}
    >
      {/* Ambient 3D floating light planes */}
      <div
        aria-hidden="true"
        className="orb-drift pointer-events-none absolute -top-24 -right-20 w-[380px] h-[380px] rounded-full bg-sky-400/15 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="orb-drift pointer-events-none absolute -bottom-28 left-1/4 w-[320px] h-[320px] rounded-full bg-teal-400/12 blur-3xl"
        style={{ animationDelay: '-4s' }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        {/* Breadcrumb */}
        <motion.nav
          aria-label="Breadcrumb"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-200/90 mb-5 bg-white/10 border border-white/15 rounded-full px-3.5 py-1.5 backdrop-blur-sm"
        >
          <Link to="/" className="inline-flex items-center gap-1 hover:text-white transition">
            <Home className="w-3.5 h-3.5" />
            <span>{lang === 'en' ? 'Home' : 'హోమ్'}</span>
          </Link>
          <ChevronRight className="w-3.5 h-3.5 opacity-60" />
          <span className="text-white">{breadcrumb}</span>
        </motion.nav>

        <motion.div
          initial={{ opacity: 0, y: 18, rotateX: 10 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-3xl origin-bottom-left"
        >
          <div className="text-xs font-bold uppercase tracking-[0.18em] text-sky-300 mb-2">
            {tag}
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.12] text-white">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-4 text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl">
              {subtitle}
            </p>
          )}
        </motion.div>
      </div>
    </section>
  );
}
