import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Scan, Radio, Activity, ShieldCheck, Zap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageBanner from '../components/PageBanner';
import TiltCard from '../components/TiltCard';

const eqIcons = [Scan, Activity, Radio, Zap, ShieldCheck];

export default function DiagnosticsPage({ dict, lang, equipment, openPortalModal }) {
  const diagRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: diagRef,
    offset: ['start end', 'end start'],
  });
  const diagImgY = useTransform(scrollYProgress, [0, 1], [-22, 22]);

  return (
    <div>
      <PageBanner
        tag={dict.techTag}
        title={dict.techTitle}
        subtitle={dict.techSub}
        breadcrumb={dict.navDiag}
        lang={lang}
      />

      <section ref={diagRef} className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5" style={{ perspective: '1000px' }}>
            <TiltCard maxTilt={7.5} scale={1.015} className="rounded-3xl overflow-hidden border border-clinical-200 shadow-xl bg-clinical-50">
              <div className="overflow-hidden">
                <motion.img
                  style={{ y: diagImgY, scale: 1.09 }}
                  src="/images/diagnostics.jpg"
                  alt="Diagnostic Suite at Siri Sanjeevani Hospitals"
                  className="w-full h-auto block will-change-transform"
                />
              </div>
            </TiltCard>
          </div>

          <div className="lg:col-span-7">
            <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">
              {lang === 'en' ? 'Precision Imaging & Intervention' : 'ఖచ్చితమైన పరీక్ష & చికిత్స'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-clinical-900 tracking-tight mb-3">
              {lang === 'en'
                ? 'In-House Imaging for Stitchless, Guided Relief'
                : 'కుట్లు లేని చికిత్స కోసం ఇన్-హౌస్ ఆధునిక పరికరాలు'}
            </h2>
            <p className="text-sm text-clinical-600 mb-6 leading-relaxed">
              {lang === 'en'
                ? 'Every nerve block, epidural, PRP injection, and RF ablation is performed under real-time X-Ray, C-Arm, or Ultrasound guidance for maximum safety and long-term accuracy.'
                : 'ప్రతి నర్వ్ బ్లాక్, ఎపిడ్యురల్, PRP ఇంజెక్షన్ మరియు RF అబ్లేషన్ రియల్-టైమ్ ఎక్స్-రే, C-Arm లేదా అల్ట్రాసౌండ్ మార్గదర్శకత్వంతో సురక్షితంగా చేయబడుతుంది.'}
            </p>

            <div className="grid sm:grid-cols-2 gap-4" style={{ perspective: '1000px' }}>
              {equipment.map((eq, idx) => {
                const Icon = eqIcons[idx] || Scan;
                return (
                  <TiltCard
                    key={eq.title}
                    maxTilt={7}
                    className={`rounded-2xl ${eq.span ? 'sm:col-span-2' : ''}`}
                  >
                    <div className="equip-card h-full p-5 rounded-2xl border border-clinical-200 bg-clinical-50 flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-med-900 to-sky-700 text-white flex items-center justify-center shrink-0 shadow-sm">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <div className="font-extrabold text-sm text-clinical-900">{eq.title}</div>
                        <p className="text-xs text-clinical-600 mt-1 leading-relaxed">{eq.desc}</p>
                      </div>
                    </div>
                  </TiltCard>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 mt-7">
              <button
                onClick={openPortalModal}
                className="btn-sweep btn-sweep-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
              >
                <span>{lang === 'en' ? 'Report Collection Guide' : 'రిపోర్ట్ కలెక్షన్ వివరాలు'}</span>
              </button>
              <Link
                to="/departments"
                className="btn-sweep btn-sweep-outline inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
              >
                <span>{lang === 'en' ? 'See 3D Spine & Treatments' : '3D వెన్నెముక చూడండి'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
