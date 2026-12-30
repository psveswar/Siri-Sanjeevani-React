import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, ClipboardList, ShieldCheck, Stethoscope, Clock, ArrowRight } from 'lucide-react';
import TiltCard from './TiltCard';

const revealProps = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
};

const guideIcons = [ClipboardList, ShieldCheck, Clock];

export default function PatientsSection({ dict, guides, pathways, faqs, lang, onBook }) {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <section id="patients" className="py-14 sm:py-20 bg-white border-t border-clinical-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Heading */}
        <motion.div {...revealProps} className="max-w-2xl mb-10">
          <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">
            {dict.resTag}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-clinical-900 tracking-tight">
            {dict.resTitle}
          </h2>
          <p className="text-sm sm:text-base text-clinical-600 mt-2">
            {lang === 'en'
              ? 'Clear guidance for first-time visits, cashless Aarogyasri & insurance support, and choosing between conservative, stitchless, or surgical care.'
              : 'మొదటి సారి వచ్చే పేషెంట్లకు సూచనలు, ఆరోగ్యశ్రీ / ఇన్సూరెన్స్ సహాయం, మరియు సరైన చికిత్సా విధానంపై స్పష్టమైన సమాచారం.'}
          </p>
        </motion.div>

        {/* 3 Visit Preparation Guide Cards */}
        <div className="grid md:grid-cols-3 gap-5 mb-12">
          {guides.map((g, idx) => {
            const Icon = guideIcons[idx] || ClipboardList;
            return (
              <TiltCard
                key={idx}
                maxTilt={3}
                className="equip-card bg-clinical-50 border border-clinical-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-white border border-clinical-200 text-med-700 flex items-center justify-center mb-4 shadow-xs">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-extrabold text-clinical-900 mb-2">
                    {lang === 'en' ? g.titleEn : g.titleTe}
                  </h3>
                  <p className="text-xs sm:text-sm text-clinical-600 leading-relaxed">
                    {lang === 'en' ? g.descEn : g.descTe}
                  </p>
                </div>
                <div className="mt-5 pt-4 border-t border-clinical-200/70 flex items-center justify-between">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-med-700">
                    {lang === 'en' ? g.tagEn : g.tagTe}
                  </span>
                  <span className="text-[11px] font-semibold text-slate-400">0{idx + 1}</span>
                </div>
              </TiltCard>
            );
          })}
        </div>

        {/* Lower Split: Care Pathway Comparison + Interactive FAQ Accordion */}
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Care Pathways */}
          <motion.div {...revealProps} className="lg:col-span-5 rounded-2xl border border-clinical-200 bg-clinical-50 p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-9 h-9 rounded-lg bg-med-900 text-white flex items-center justify-center shrink-0">
                <Stethoscope className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-clinical-900">
                  {lang === 'en' ? 'Our Stepwise Treatment Approach' : 'మా దశలవారీ చికిత్సా విధానం'}
                </h3>
                <p className="text-[11px] text-clinical-600">
                  {lang === 'en' ? 'Right level of care for your condition' : 'మీ సమస్యకు తగిన చికిత్సా స్థాయి'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {pathways.map((p, i) => (
                <div
                  key={i}
                  className="bg-white rounded-xl border border-clinical-200/90 p-4 flex gap-3.5 items-start"
                >
                  <span className="text-xs font-extrabold text-white bg-med-900 rounded-md px-2 py-1 shrink-0 tabular-nums">
                    0{i + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-clinical-900">
                      {lang === 'en' ? p.titleEn : p.titleTe}
                    </div>
                    <p className="text-xs text-clinical-600 mt-1 leading-relaxed">
                      {lang === 'en' ? p.descEn : p.descTe}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => onBook()}
              className="btn-sweep btn-sweep-primary mt-5 w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-xs font-semibold"
            >
              <span>{lang === 'en' ? 'Schedule an Evaluation' : 'పరీక్ష కోసం బుక్ చేయండి'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </motion.div>

          {/* Bilingual FAQ Accordion */}
          <motion.div {...revealProps} className="lg:col-span-7">
            <h3 className="text-base sm:text-lg font-extrabold text-clinical-900 mb-4">
              {lang === 'en' ? 'Frequently Asked Patient Questions' : 'పేషెంట్లు తరచుగా అడిగే ప్రశ్నలు'}
            </h3>
            <div className="space-y-2.5">
              {faqs.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl border transition-colors ${
                      isOpen
                        ? 'bg-clinical-50 border-med-200 shadow-xs'
                        : 'bg-white border-clinical-200 hover:border-slate-300'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="text-sm font-bold text-clinical-900">
                        {lang === 'en' ? faq.qEn : faq.qTe}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-med-700 shrink-0 transition-transform duration-300 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className="px-5 pb-4 text-xs sm:text-sm text-clinical-600 leading-relaxed border-t border-clinical-200/60 pt-3">
                            {lang === 'en' ? faq.aEn : faq.aTe}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
