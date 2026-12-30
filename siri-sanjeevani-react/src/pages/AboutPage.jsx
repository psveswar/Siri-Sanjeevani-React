import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, HeartPulse, Award, Clock } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import TiltCard from '../components/TiltCard';

const stats = [
  { val: '10+', labelEn: 'Years of Experience', labelTe: 'సంవత్సరాల అనుభవం', icon: Award },
  { val: '24/7', labelEn: 'Fracture & Trauma Care', labelTe: 'అత్యవసర ఫ్రాక్చర్ సేవలు', icon: Clock },
  { val: '6', labelEn: 'Specialty Care Areas', labelTe: 'ప్రత్యేక వైద్య విభాగాలు', icon: HeartPulse },
  { val: '100%', labelEn: 'Aarogyasri & TPA Support', labelTe: 'ఆరోగ్యశ్రీ & ఇన్సూరెన్స్', icon: ShieldCheck },
];

export default function AboutPage({ dict, lang }) {
  return (
    <div>
      <PageBanner
        tag={dict.aboutTag}
        title={dict.aboutTitle}
        subtitle={dict.aboutP1}
        breadcrumb={dict.navAbout}
        lang={lang}
      />

      {/* Milestone Stats Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-10 mb-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4" style={{ perspective: '1000px' }}>
          {stats.map((s) => {
            const Icon = s.icon;
            return (
              <TiltCard
                key={s.labelEn}
                maxTilt={7.5}
                className="rounded-2xl bg-white border border-clinical-200 p-5 shadow-lg flex items-center gap-4"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-med-900 to-sky-700 text-white flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-clinical-900 leading-none">{s.val}</div>
                  <div className="text-xs font-medium text-clinical-600 mt-1">
                    {lang === 'en' ? s.labelEn : s.labelTe}
                  </div>
                </div>
              </TiltCard>
            );
          })}
        </div>
      </section>

      {/* Main About Story & 3-Step Journey */}
      <section className="py-10 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-start">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="lg:col-span-5 space-y-5"
          >
            <div className="text-xs font-bold uppercase tracking-widest text-med-700">
              {lang === 'en' ? 'Who We Are' : 'మా హాస్పిటల్ గురించి'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-clinical-900 tracking-tight">
              {lang === 'en'
                ? 'Combining Orthopaedic Surgery with Stitchless Pain Medicine'
                : 'ఆర్థోపెడిక్ సర్జరీ మరియు కుట్లు లేని నొప్పి చికిత్సల సమ్మేళనం'}
            </h2>
            <p className="text-sm text-clinical-600 leading-relaxed">{dict.aboutP1}</p>
            <p className="text-sm text-clinical-600 leading-relaxed">
              {lang === 'en'
                ? 'Located on Arts College Road in Srikakulam, our center offers complete care from accurate in-house digital X-Ray & Ultrasound diagnosis to minimally invasive nerve blocks, PRP injections, Radio Frequency Ablation, Ozone therapy, and advanced orthopaedic surgery when needed.'
                : 'శ్రీకాకుళం ఆర్ట్స్ కాలేజ్ రోడ్‌లో ఉన్న మా సెంటర్‌లో డిజిటల్ ఎక్స్-రే, అల్ట్రాసౌండ్ నిర్ధారణ నుండి నర్వ్ బ్లాక్స్, PRP, రేడియో ఫ్రీక్వెన్సీ అబ్లేషన్, ఓజోన్ థెరపి మరియు అవసరమైనప్పుడు ఆర్థోపెడిక్ శస్త్రచికిత్సల వరకు పూర్తి వైద్య సేవలు అందుబాటులో ఉన్నాయి.'}
            </p>
            <div className="flex flex-wrap gap-2 text-xs font-semibold pt-2">
              <span className="px-3 py-1.5 rounded-lg bg-med-50 border border-med-200 text-med-900">Aarogyasri Accepted</span>
              <span className="px-3 py-1.5 rounded-lg bg-med-50 border border-med-200 text-med-900">Health Insurance / TPA</span>
              <span className="px-3 py-1.5 rounded-lg bg-med-50 border border-med-200 text-med-900">24/7 Fracture Care</span>
            </div>
            <div className="flex flex-wrap gap-3 pt-3">
              <Link to="/doctors" className="btn-sweep btn-sweep-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold">
                <span>{lang === 'en' ? 'Meet Our Specialists' : 'మా డాక్టర్లను కలవండి'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/contact" className="btn-sweep btn-sweep-outline inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold">
                <span>{lang === 'en' ? 'Visit Hospital' : 'సంప్రదించండి'}</span>
              </Link>
            </div>
          </motion.div>

          <div className="lg:col-span-7 grid sm:grid-cols-3 gap-4" style={{ perspective: '1000px' }}>
            {[
              {
                n: '01',
                tEn: 'Root-Cause Diagnosis',
                tTe: 'ఖచ్చితమైన నిర్ధారణ',
                dEn: 'Clinical evaluation supported by in-house X-Ray and Ultrasound imaging.',
                dTe: 'ఇన్-హౌస్ ఎక్స్-రే & అల్ట్రాసౌండ్ పరీక్షలతో నొప్పి మూలకారణం గుర్తింపు.',
              },
              {
                n: '02',
                tEn: 'Targeted Treatment',
                tTe: 'లక్ష్యాత్మక చికిత్స',
                dEn: 'Medication, stitchless nerve blocks, PRP therapy, RFA, or surgery when needed.',
                dTe: 'మందులు, కుట్లు లేని నర్వ్ బ్లాక్స్, PRP, RFA లేదా అవసరమైతే శస్త్రచికిత్స.',
              },
              {
                n: '03',
                tEn: 'Guided Recovery',
                tTe: 'సురక్షిత రికవరీ',
                dEn: 'Clear follow-up care and mobility guidance to return to daily life safely.',
                dTe: 'మీరు త్వరగా సాధారణ జీవితంలోకి తిరిగి రావడానికి ఫాలో-అప్ & జాగ్రత్తలు.',
              },
            ].map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20, rotateX: 6 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ delay: i * 0.1, duration: 0.55 }}
              >
                <TiltCard
                  maxTilt={7}
                  className="h-full p-6 rounded-2xl bg-med-950 text-white border border-white/10 shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div
                      className="text-4xl font-bold text-sky-300/90 mb-3"
                      style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
                    >
                      {s.n}
                    </div>
                    <h3 className="text-base font-extrabold text-white mb-2">
                      {lang === 'en' ? s.tEn : s.tTe}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {lang === 'en' ? s.dEn : s.dTe}
                    </p>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
