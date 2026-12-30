import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Accessibility,
  Brain,
  Footprints,
  UserRound,
  AlignVerticalSpaceAround,
} from 'lucide-react';
import PageBanner from '../components/PageBanner';
import AnatomyLocator from '../components/AnatomyLocator';
import DeptStackCard from '../components/DeptStackCard';
import TiltCard from '../components/TiltCard';

const iconMap = {
  back: AlignVerticalSpaceAround,
  knee: Footprints,
  shoulder: Accessibility,
  neck: UserRound,
  headache: Brain,
  other: Sparkles,
};

export default function DepartmentsPage({ dict, lang, categories, openDeptModal }) {
  const [searchParams] = useSearchParams();
  const initialCat = searchParams.get('cat') || 'back';
  const initialQuery = searchParams.get('q') || '';

  const [activeCat, setActiveCat] = useState(
    categories.some((c) => c.id === initialCat) ? initialCat : 'back'
  );
  const [searchQuery, setSearchQuery] = useState(initialQuery);

  useEffect(() => {
    const q = searchParams.get('q');
    const c = searchParams.get('cat');
    if (q !== null) setSearchQuery(q);
    if (c && categories.some((item) => item.id === c)) setActiveCat(c);
  }, [searchParams, categories]);

  const searchMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const results = [];
    categories.forEach((cat) => {
      const catTitle = lang === 'en' ? cat.en : cat.te;
      cat.causes.forEach((item) => {
        if (
          item.en.toLowerCase().includes(q) ||
          item.te.toLowerCase().includes(q) ||
          catTitle.toLowerCase().includes(q)
        ) {
          results.push({ cat: catTitle, type: 'Condition', ...item });
        }
      });
      cat.treatments.forEach((item) => {
        if (
          item.en.toLowerCase().includes(q) ||
          item.te.toLowerCase().includes(q) ||
          catTitle.toLowerCase().includes(q)
        ) {
          results.push({ cat: catTitle, type: 'Treatment', ...item });
        }
      });
    });
    return results;
  }, [searchQuery, lang, categories]);

  const currentCategory = categories.find((c) => c.id === activeCat) || categories[0];

  const handleAnatomySelect = (catId) => {
    setSearchQuery('');
    setActiveCat(catId);
  };

  const panelClasses = [
    'bg-[#0f2137] text-white',
    'bg-[#eff4fa] text-[#0f172a] md:border-l border-[#dce5f0]',
    'bg-[#132944] text-white',
    'bg-[#f1f5f9] text-[#0f172a] md:border-l border-[#dce5f0]',
    'bg-[#0c1e35] text-white',
    'bg-[#eef3f9] text-[#0f172a] md:border-l border-[#dce5f0]',
  ];

  return (
    <div>
      <PageBanner
        tag={dict.deptTag}
        title={dict.deptTitle}
        subtitle={dict.deptSub}
        breadcrumb={dict.navDepts}
        lang={lang}
      />

      {/* Interactive 3D 360° Spine + Treatments Directory */}
      <section className="py-14 sm:py-20 bg-white border-b border-clinical-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">
                {dict.treatTag}
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-clinical-900 tracking-tight">
                {dict.treatTitle}
              </h2>
              <p className="text-sm text-clinical-600 mt-1">{dict.treatSub}</p>
            </div>
            <div className="relative w-full md:w-80 shrink-0">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                type="text"
                placeholder={
                  lang === 'en' ? 'Search pain or treatment...' : 'నొప్పి లేదా చికిత్స వెతకండి...'
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-clinical-200 bg-clinical-50 focus:bg-white focus:border-med-600 outline-none text-sm transition"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-8">
            {categories.map((cat) => {
              const isSelected = !searchQuery && activeCat === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => handleAnatomySelect(cat.id)}
                  className={`tab-pill relative px-4 py-2 rounded-xl border text-xs font-bold transition ${
                    isSelected
                      ? 'active text-white border-med-900'
                      : 'bg-clinical-50 text-clinical-800 border-clinical-200 hover:border-med-600'
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="activeDeptTab"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-xl bg-med-900 -z-0"
                    />
                  )}
                  <span className="relative z-10">{lang === 'en' ? cat.en : cat.te}</span>
                </button>
              );
            })}
          </div>

          {searchQuery ? (
            searchMatches.length === 0 ? (
              <div className="p-10 text-center rounded-2xl border border-clinical-200 bg-clinical-50 text-clinical-600 text-sm">
                No matching conditions or treatments found for &ldquo;{searchQuery}&rdquo;.
              </div>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {searchMatches.map((m, idx) => (
                  <TiltCard key={idx} maxTilt={6.5} className="rounded-2xl">
                    <div
                      style={{ animationDelay: `${Math.min(idx * 40, 400)}ms` }}
                      className="cond-item equip-card h-full p-5 rounded-2xl border border-clinical-200 bg-clinical-50"
                    >
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                            m.type === 'Treatment'
                              ? 'bg-med-100 text-med-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {m.type}
                        </span>
                        <span className="text-[11px] text-slate-500">{m.cat}</span>
                      </div>
                      <div className="text-sm font-bold text-clinical-900">
                        {lang === 'en' ? m.en : m.te}
                      </div>
                      <div
                        className={`text-xs text-slate-500 mt-0.5 ${
                          lang === 'en' ? 'font-telugu' : ''
                        }`}
                      >
                        {lang === 'en' ? m.te : m.en}
                      </div>
                    </div>
                  </TiltCard>
                ))}
              </div>
            )
          ) : (
            <div className="grid lg:grid-cols-12 gap-7 items-start">
              <div className="lg:col-span-5">
                <AnatomyLocator
                  categories={categories}
                  activeCat={activeCat}
                  onSelect={handleAnatomySelect}
                  lang={lang}
                />
              </div>

              <div className="lg:col-span-7">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCat}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="grid md:grid-cols-2 gap-5"
                  >
                    <div className="rounded-2xl border border-clinical-200 bg-clinical-50 p-6">
                      <h3 className="text-base font-extrabold text-clinical-900 mb-4">
                        {dict.causesHeading}
                      </h3>
                      <ul className="space-y-2.5">
                        {currentCategory.causes.map((item, i) => (
                          <li
                            key={`${activeCat}-c-${i}`}
                            style={{ animationDelay: `${i * 45}ms` }}
                            className="cond-item p-3.5 rounded-xl bg-white border border-clinical-200/80"
                          >
                            <div className="text-sm font-semibold text-clinical-900">
                              {lang === 'en' ? item.en : item.te}
                            </div>
                            <div
                              className={`text-xs text-slate-500 mt-0.5 ${
                                lang === 'en' ? 'font-telugu' : ''
                              }`}
                            >
                              {lang === 'en' ? item.te : item.en}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-2xl border border-med-200 bg-med-50/50 p-6">
                      <h3 className="text-base font-extrabold text-med-950 mb-4">
                        {dict.treatmentsHeading}
                      </h3>
                      <ul className="space-y-2.5">
                        {currentCategory.treatments.map((item, i) => (
                          <li
                            key={`${activeCat}-t-${i}`}
                            style={{ animationDelay: `${70 + i * 45}ms` }}
                            className="cond-item p-3.5 rounded-xl bg-white border border-med-100"
                          >
                            <div className="text-sm font-semibold text-clinical-900">
                              {lang === 'en' ? item.en : item.te}
                            </div>
                            <div
                              className={`text-xs text-slate-500 mt-0.5 ${
                                lang === 'en' ? 'font-telugu' : ''
                              }`}
                            >
                              {lang === 'en' ? item.te : item.en}
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Sticky 3D Stacked Specialty Cards */}
      <section className="py-14 sm:py-20 bg-clinical-50" style={{ perspective: '1200px' }}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">
              {lang === 'en' ? 'Specialty Deck' : 'ప్రత్యేక విభాగాల కార్డులు'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-clinical-900 tracking-tight">
              {lang === 'en'
                ? 'Scroll Through Our Core Departments'
                : 'మా ప్రధాన వైద్య విభాగాలను చూడండి'}
            </h2>
          </div>

          <div className="dept-stack max-w-6xl mx-auto">
            {categories.map((cat, idx) => {
              const Icon = iconMap[cat.id] || Sparkles;
              return (
                <DeptStackCard
                  key={cat.id}
                  cat={cat}
                  idx={idx}
                  total={categories.length}
                  lang={lang}
                  Icon={Icon}
                  panelClass={panelClasses[idx % panelClasses.length]}
                  isDark={idx % 2 === 0}
                  onExplore={openDeptModal}
                />
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
