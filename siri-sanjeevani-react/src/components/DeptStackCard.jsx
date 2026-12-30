import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';

function AnimatedCount({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDisplay(value);
      return;
    }
    let start = null;
    const duration = 680;
    let rafId;
    const step = (ts) => {
      if (!start) start = ts;
      const progress = Math.min((ts - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export default function DeptStackCard({
  cat,
  idx,
  total,
  lang,
  Icon,
  panelClass,
  isDark,
  onExplore,
}) {
  const cardRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: cardRef,
    offset: ['start 30%', 'end start'],
  });

  // Noticeable 3D stacked-deck recession as subsequent cards glide over
  const scale = useTransform(scrollYProgress, [0, 0.65, 1], [1, 0.96, 0.93]);
  const rotateX = useTransform(scrollYProgress, [0, 1], [0, 5.5]);
  const subtleOpacity = useTransform(scrollYProgress, [0, 0.8, 1], [1, 0.97, 0.86]);

  return (
    <motion.article
      ref={cardRef}
      initial={{ opacity: 0, y: 28, rotateX: 6 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      style={{
        '--stack-top': `${118 + idx * 16}px`,
        scale,
        rotateX,
        opacity: subtleOpacity,
        transformPerspective: 1100,
        transformOrigin: 'center top',
      }}
      className="dept-stack-card group grid md:grid-cols-12 items-stretch"
    >
      <div className="md:col-span-7 p-6 sm:p-10 flex flex-col justify-between bg-white">
        <div>
          <div className="flex items-center gap-3.5 mb-5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-med-900 to-med-700 text-white flex items-center justify-center shrink-0 shadow-md transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-clinical-900 tracking-tight">
                {lang === 'en' ? cat.en : cat.te}
              </h3>
              <p className={`text-xs text-slate-500 font-medium mt-0.5 ${lang === 'en' ? 'font-telugu' : ''}`}>
                {lang === 'en' ? cat.te : cat.en}
              </p>
            </div>
          </div>
          <p className="text-sm text-clinical-600 leading-relaxed mb-5 max-w-xl">{cat.desc}</p>
          <ul className="space-y-2.5 mb-6">
            {cat.treatments.slice(0, 3).map((t, i) => (
              <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-clinical-800">
                <span className="w-1.5 h-1.5 rounded-full bg-med-700 mt-2 shrink-0" />
                <span>{lang === 'en' ? t.en : t.te}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-between pt-5 border-t border-slate-100">
          <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Specialty 0{idx + 1} / 0{total}
          </span>
          <button
            type="button"
            onClick={() => onExplore(cat)}
            className="inline-flex items-center gap-3 text-sm font-bold text-clinical-900 hover:text-med-700 transition"
          >
            <span>{lang === 'en' ? 'Explore Procedures' : 'చికిత్సలు చూడండి'}</span>
            <span className="stack-arrow-btn">
              <ArrowRight className="w-4 h-4" />
            </span>
          </button>
        </div>
      </div>

      <div className={`md:col-span-5 ${panelClass} p-7 sm:p-9 flex flex-col justify-between relative overflow-hidden`}>
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -top-20 -right-20 w-60 h-60 rounded-full blur-3xl transition-transform duration-500 group-hover:scale-125 ${
            isDark ? 'bg-sky-400/20' : 'bg-med-600/10'
          }`}
        />
        <div className={`relative flex items-center justify-between border-b pb-4 ${isDark ? 'border-white/15' : 'border-slate-300/70'}`}>
          <span className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${isDark ? 'text-slate-300' : 'text-slate-500'}`}>
            Siri Sanjeevani
          </span>
          <span className={`text-[11px] font-semibold ${isDark ? 'text-sky-300' : 'text-med-700'}`}>
            Orthopaedics &amp; Pain
          </span>
        </div>
        <div className="relative py-6">
          <div
            className={`text-6xl sm:text-7xl font-bold leading-none select-none transition-transform duration-500 group-hover:translate-x-2 ${isDark ? 'text-white/20' : 'text-slate-900/10'}`}
            style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
          >
            0{idx + 1}
          </div>
          <div className={`mt-4 grid grid-cols-2 gap-4 pt-4 border-t ${isDark ? 'border-white/15' : 'border-slate-300/70'}`}>
            <div>
              <div className="text-3xl font-extrabold tabular-nums">
                <AnimatedCount value={cat.causes.length} />
              </div>
              <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {lang === 'en' ? 'Conditions' : 'సమస్యలు'}
              </div>
            </div>
            <div>
              <div className="text-3xl font-extrabold tabular-nums">
                <AnimatedCount value={cat.treatments.length} />
              </div>
              <div className={`text-[11px] mt-0.5 ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                {lang === 'en' ? 'Procedures' : 'చికిత్సలు'}
              </div>
            </div>
          </div>
        </div>
        <div className={`relative text-xs leading-relaxed ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
          {lang === 'en'
            ? 'Precision diagnosis with X-Ray, Ultrasound & C-Arm guided stitchless options.'
            : 'ఎక్స్-రే, అల్ట్రాసౌండ్ & C-Arm గైడెడ్ కుట్లు లేని ఖచ్చితమైన చికిత్సలు.'}
        </div>
      </div>
    </motion.article>
  );
}
