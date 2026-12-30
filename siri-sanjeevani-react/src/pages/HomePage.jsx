import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  CalendarPlus,
  Check,
  FileText,
  PhoneCall,
  Search,
  ShieldCheck,
  Siren,
  Sparkles,
  Accessibility,
  Brain,
  Footprints,
  UserRound,
  AlignVerticalSpaceAround,
  Award,
  Activity,
  Scan,
} from 'lucide-react';
import TiltCard from '../components/TiltCard';
import ServicesMarquee from '../components/ServicesMarquee';
import Spine3DViewer from '../components/Spine3DViewer';

const iconMap = {
  back: AlignVerticalSpaceAround,
  knee: Footprints,
  shoulder: Accessibility,
  neck: UserRound,
  headache: Brain,
  other: Sparkles,
};

const revealProps = {
  initial: { opacity: 0, y: 26, rotateX: 5 },
  whileInView: { opacity: 1, y: 0, rotateX: 0 },
  viewport: { once: true, amount: 0.14 },
  transition: { duration: 0.58, ease: [0.22, 1, 0.36, 1] },
};

export default function HomePage({
  dict,
  lang,
  categories,
  doctors,
  openBookModal,
  openPortalModal,
  openDoctorModal,
}) {
  const navigate = useNavigate();
  const [heroInput, setHeroInput] = useState('');
  const [spineCat, setSpineCat] = useState('back');
  const heroRef = useRef(null);

  const { scrollYProgress: heroProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroImgY = useTransform(heroProgress, [0, 1], [0, 42]);
  const heroCardY = useTransform(heroProgress, [0, 1], [0, -28]);
  const heroFloatY = useTransform(heroProgress, [0, 1], [0, -36]);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const q = heroInput.trim();
    navigate(q ? `/departments?q=${encodeURIComponent(q)}` : '/departments');
  };

  const activeSpineCategory = categories.find((c) => c.id === spineCat) || categories[0];

  return (
    <div>
      {/* Editorial 3D Split Hero */}
      <section
        ref={heroRef}
        className="relative bg-gradient-to-br from-[#f4f7fc] via-white to-[#eef4fb] border-b border-clinical-200 overflow-hidden"
        style={{ perspective: '1200px' }}
      >
        {/* Ambient drifting 3D depth orbs */}
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -top-24 right-[10%] w-[420px] h-[420px] rounded-full bg-sky-300/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -bottom-32 -left-20 w-[380px] h-[380px] rounded-full bg-teal-300/15 blur-3xl"
          style={{ animationDelay: '-5s' }}
        />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 text-xs font-semibold text-med-800 bg-white border border-clinical-200 rounded-full px-3.5 py-1.5 mb-6 shadow-xs"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-med-600" />
              <span>{dict.heroBadge}</span>
            </motion.div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-extrabold text-clinical-900 leading-[1.1] tracking-tight mb-5">
              <motion.span
                initial={{ opacity: 0, y: 24, rotateX: 18 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block origin-bottom-left"
              >
                {dict.heroTitle}
              </motion.span>
              <br />
              <motion.span
                initial={{ opacity: 0, y: 24, rotateX: 18 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{ duration: 0.65, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
                className="inline-block origin-bottom-left text-med-700"
              >
                {dict.heroTitle2}
              </motion.span>
            </h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.22 }}
              className="text-base sm:text-[17px] text-clinical-600 leading-relaxed max-w-xl mb-7"
            >
              {dict.heroDesc}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.3 }}
              className="flex flex-wrap items-center gap-3 mb-7"
            >
              <button
                onClick={() => openBookModal()}
                className="btn-sweep btn-sweep-primary inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm shadow-md"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{dict.btnBook}</span>
              </button>
              <Link
                to="/doctors"
                className="btn-sweep btn-sweep-outline inline-flex items-center gap-2 px-6 py-3.5 rounded-xl font-semibold text-sm shadow-xs"
              >
                <span>{dict.btnFindDoc}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>

            <motion.form
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.38 }}
              onSubmit={handleHeroSearch}
              className="bg-white border border-clinical-200 rounded-2xl p-1.5 shadow-md max-w-xl flex flex-col sm:flex-row gap-1.5"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  value={heroInput}
                  onChange={(e) => setHeroInput(e.target.value)}
                  type="text"
                  placeholder={
                    lang === 'en'
                      ? 'Search symptom, treatment or doctor (e.g., Sciatica, Knee, PRP)'
                      : 'లక్షణం, చికిత్స లేదా డాక్టర్ పేరు వెతకండి (ఉదా: సయాటికా, మోకాలి నొప్పి)'
                  }
                  className="w-full pl-10 pr-3 py-2.5 rounded-xl text-sm text-clinical-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-med-100"
                />
              </div>
              <button type="submit" className="btn-sweep btn-sweep-teal px-5 py-2.5 rounded-xl text-sm font-semibold shrink-0">
                {dict.btnSearch}
              </button>
            </motion.form>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-7 text-xs font-semibold text-clinical-600">
              <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-med-600" /> 10+ Years Experience</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-med-600" /> 24/7 Trauma &amp; Fracture Care</span>
              <span className="inline-flex items-center gap-1.5"><Check className="w-4 h-4 text-med-600" /> Stitchless Pain Procedures</span>
            </div>
          </div>

          {/* 3D Layered Hero Visual */}
          <div className="lg:col-span-5 relative">
            <motion.div
              style={{ y: heroImgY }}
              initial={{ opacity: 0, scale: 0.94, rotateY: -10 }}
              animate={{ opacity: 1, scale: 1, rotateY: 0 }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard
                maxTilt={8}
                scale={1.02}
                lift={8}
                className="rounded-3xl overflow-hidden border border-clinical-200 shadow-2xl bg-white"
              >
                <img
                  src="/images/hero.jpg"
                  alt="Siri Sanjeevani Hospitals lobby"
                  className="w-full h-[330px] sm:h-[400px] lg:h-[440px] object-cover object-center"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-med-950/55 via-med-950/15 to-transparent" />
              </TiltCard>
            </motion.div>

            {/* Floating 3D Experience Badge */}
            <motion.div
              style={{ y: heroFloatY }}
              initial={{ opacity: 0, x: 20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.6 }}
              className="hidden sm:flex float-3d-slow absolute -top-5 -right-4 bg-white/95 backdrop-blur-md border border-clinical-200 rounded-2xl px-4 py-3 shadow-xl items-center gap-3 z-10"
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-med-900 to-teal-700 text-white flex items-center justify-center shadow-sm">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-extrabold text-clinical-900 leading-none">10+ Years</div>
                <div className="text-[11px] font-medium text-clinical-600 mt-0.5">Ortho &amp; Pain Care</div>
              </div>
            </motion.div>

            {/* Floating 3D SOS Card */}
            <motion.div
              style={{ y: heroCardY }}
              initial={{ opacity: 0, x: -20, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ delay: 0.45, duration: 0.6 }}
              className="hero-sos-float float-3d-reverse mt-4 sm:mt-0 sm:absolute sm:-bottom-6 sm:-left-6 bg-white/95 backdrop-blur-md rounded-2xl border border-clinical-200 p-4 flex items-center gap-3.5 max-w-xs z-10"
            >
              <div className="w-11 h-11 rounded-xl bg-sos-50 text-sos-700 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-sos-700">
                  {dict.cardEmergLabel}
                </div>
                <a href="tel:9642219319" className="text-base font-extrabold text-clinical-900 hover:text-med-700 transition">
                  9642 219 319
                </a>
                <div className="text-[11px] text-clinical-600">
                  Alt: <a href="tel:9642319419" className="hover:underline font-medium">9642 319 419</a>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Quick-Access 3D Card Strip */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5" style={{ perspective: '1000px' }}>
          <TiltCard maxTilt={8} className="rounded-2xl">
            <button
              onClick={() => openBookModal()}
              className="w-full h-full text-left bg-white border border-clinical-200 border-t-[4px] border-t-med-700 rounded-2xl p-5 shadow-sm hover:shadow-xl transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold text-clinical-900">OPD Appointment</span>
                <CalendarPlus className="w-4 h-4 text-med-700" />
              </div>
              <p className="text-xs text-clinical-600 leading-relaxed">Schedule a consultation with our orthopaedic or pain specialists.</p>
            </button>
          </TiltCard>
          <TiltCard maxTilt={8} className="rounded-2xl">
            <button
              onClick={() => openPortalModal()}
              className="w-full h-full text-left bg-white border border-clinical-200 border-t-[4px] border-t-sky-600 rounded-2xl p-5 shadow-sm hover:shadow-xl transition"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold text-clinical-900">Diagnostic Reports</span>
                <FileText className="w-4 h-4 text-sky-700" />
              </div>
              <p className="text-xs text-clinical-600 leading-relaxed">X-Ray, ultrasound report collection &amp; billing guidance.</p>
            </button>
          </TiltCard>
          <TiltCard maxTilt={8} className="rounded-2xl">
            <a
              href="tel:9642219319"
              className="h-full bg-white border border-clinical-200 border-t-[4px] border-t-sos-700 rounded-2xl p-5 shadow-sm hover:shadow-xl transition block"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold text-sos-700">24/7 Emergency Care</span>
                <Siren className="w-4 h-4 text-sos-700" />
              </div>
              <p className="text-xs text-clinical-600 leading-relaxed">Fractures, plaster casts &amp; acute trauma — call 9642 219 319.</p>
            </a>
          </TiltCard>
          <TiltCard maxTilt={8} className="rounded-2xl">
            <Link
              to="/patients"
              className="h-full bg-white border border-clinical-200 border-t-[4px] border-t-emerald-700 rounded-2xl p-5 shadow-sm hover:shadow-xl transition block"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-extrabold text-clinical-900">Aarogyasri &amp; Insurance</span>
                <ShieldCheck className="w-4 h-4 text-emerald-700" />
              </div>
              <p className="text-xs text-clinical-600 leading-relaxed">Cashless Aarogyasri &amp; health insurance desk support.</p>
            </Link>
          </TiltCard>
        </div>
      </section>

      {/* Services Marquee */}
      <ServicesMarquee lang={lang} />

      {/* Featured Interactive 3D 360° Spine Showcase */}
      <section className="py-16 sm:py-22 bg-gradient-to-b from-clinical-50 via-white to-clinical-50 border-b border-clinical-200 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid lg:grid-cols-12 gap-10 items-center">
          <motion.div {...revealProps} className="lg:col-span-6">
            <Spine3DViewer
              activeCat={spineCat}
              onSelectCategory={setSpineCat}
              lang={lang}
              heightClass="h-[420px] sm:h-[490px]"
            />
          </motion.div>

          <motion.div {...revealProps} className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-med-50 border border-med-200 text-[11px] font-bold uppercase tracking-wider text-med-700">
              <Scan className="w-3.5 h-3.5" />
              <span>{lang === 'en' ? 'Interactive 3D Anatomy' : 'ఇంటరాక్టివ్ 3D వెన్నెముక'}</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-clinical-900 tracking-tight leading-tight">
              {lang === 'en'
                ? 'Rotate & Explore the 3D Spine in Full 360°'
                : '3D వెన్నెముకను 360° తిప్పి సమస్యలను తెలుసుకోండి'}
            </h2>

            <p className="text-sm sm:text-base text-clinical-600 leading-relaxed">
              {lang === 'en'
                ? 'Drag the 3D spinal column in any direction, toggle X-Ray C-Arm Fluoroscopy mode, and click any vertebra region (Cervical, Thoracic, Lumbar, or Sacral) to preview targeted stitchless treatments.'
                : '3D వెన్నెముకను ఏ వైపుకైనా తిప్పవచ్చు, X-Ray మోడ్ మార్చి చూడవచ్చు, మరియు ఏదైనా వెన్ను భాగాన్ని ఎంచుకొని ఖచ్చితమైన చికిత్సల వివరాలను చూడవచ్చు.'}
            </p>

            {/* Live Selected Region Treatment Preview Card */}
            <div className="rounded-2xl border border-clinical-200 bg-white p-5 shadow-md space-y-3">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-clinical-100">
                <div>
                  <div className="text-[10.5px] font-bold uppercase tracking-wider text-med-700">
                    {lang === 'en' ? 'Selected Region Care' : 'ఎంచుకున్న ప్రాంత చికిత్సలు'}
                  </div>
                  <div className="text-lg font-extrabold text-clinical-900">
                    {lang === 'en' ? activeSpineCategory.en : activeSpineCategory.te}
                  </div>
                </div>
                <Activity className="w-5 h-5 text-teal-600 shrink-0" />
              </div>

              <div className="grid sm:grid-cols-2 gap-2">
                {activeSpineCategory.treatments.slice(0, 4).map((t, i) => (
                  <div
                    key={i}
                    className="px-3 py-2 rounded-xl bg-clinical-50 border border-clinical-200/80 text-xs font-semibold text-clinical-800 flex items-start gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-med-600 mt-1.5 shrink-0" />
                    <span>{lang === 'en' ? t.en : t.te}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/departments"
                className="btn-sweep btn-sweep-primary inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm"
              >
                <span>{lang === 'en' ? 'Explore All Departments' : 'అన్ని విభాగాలు చూడండి'}</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/diagnostics"
                className="btn-sweep btn-sweep-outline inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
              >
                <span>{lang === 'en' ? 'C-Arm & Diagnostics' : 'డయాగ్నొస్టిక్స్ చూడండి'}</span>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Explore Hospital Specialties Grid */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...revealProps} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl">
              <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">{dict.deptTag}</div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-clinical-900 tracking-tight">{dict.deptTitle}</h2>
            </div>
            <Link to="/departments" className="inline-flex items-center gap-2 text-sm font-bold text-med-700 hover:text-med-900 transition shrink-0">
              <span>{lang === 'en' ? 'View Full Directory' : 'పూర్తి వివరాలు'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" style={{ perspective: '1000px' }}>
            {categories.map((cat, idx) => {
              const Icon = iconMap[cat.id] || Sparkles;
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 20, rotateX: 5 }}
                  whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ delay: idx * 0.06, duration: 0.5 }}
                >
                  <TiltCard maxTilt={7} className="h-full rounded-2xl">
                    <Link
                      to={`/departments?cat=${cat.id}`}
                      className="equip-card h-full rounded-2xl border border-clinical-200 bg-clinical-50/80 p-6 flex flex-col justify-between shadow-xs block"
                    >
                      <div>
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-med-900 to-med-700 text-white flex items-center justify-center mb-4 shadow-sm">
                          <Icon className="w-5 h-5" />
                        </div>
                        <h3 className="text-lg font-extrabold text-clinical-900">
                          {lang === 'en' ? cat.en : cat.te}
                        </h3>
                        <p className={`text-xs text-slate-500 font-medium mt-0.5 ${lang === 'en' ? 'font-telugu' : ''}`}>
                          {lang === 'en' ? cat.te : cat.en}
                        </p>
                        <p className="text-xs sm:text-sm text-clinical-600 mt-3 leading-relaxed">
                          {cat.desc}
                        </p>
                      </div>
                      <div className="mt-5 pt-3 border-t border-clinical-200/70 flex items-center justify-between text-xs font-bold text-med-700">
                        <span>{cat.treatments.length} {lang === 'en' ? 'Procedures' : 'చికిత్సలు'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </Link>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Specialists Preview */}
      <section className="py-16 sm:py-20 bg-clinical-50 border-t border-clinical-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...revealProps} className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-xl">
              <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-2">{dict.doctorsTag}</div>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-clinical-900 tracking-tight">{dict.doctorsTitle}</h2>
            </div>
            <Link to="/doctors" className="inline-flex items-center gap-2 text-sm font-bold text-med-700 hover:text-med-900 transition shrink-0">
              <span>{lang === 'en' ? 'Meet Full Team' : 'డాక్టర్ల పేజీ చూడండి'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 max-w-5xl" style={{ perspective: '1000px' }}>
            {doctors.map((doc) => (
              <motion.div key={doc.id} {...revealProps}>
                <TiltCard maxTilt={6.5} className="bg-white rounded-2xl border border-clinical-200 overflow-hidden flex flex-col sm:flex-row shadow-sm hover:shadow-xl transition h-full">
                  <div className={`sm:w-44 ${doc.bg} p-3 flex items-center justify-center shrink-0`}>
                    <img src={doc.image} alt={doc.name} className="w-36 h-44 sm:w-full sm:h-52 object-cover object-top rounded-xl" />
                  </div>
                  <div className="p-6 flex flex-col justify-between flex-1">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-med-700 mb-1">{doc.badge}</div>
                      <h3 className="text-lg font-extrabold text-clinical-900">{doc.name}</h3>
                      <p className="text-xs font-semibold text-clinical-600 mt-1">{doc.quals}</p>
                      <p className="text-sm text-clinical-600 mt-3 leading-relaxed">{doc.role}</p>
                      <p className="text-xs text-slate-500 font-telugu mt-1">{doc.telugu}</p>
                    </div>
                    <div className="flex gap-2.5 mt-5">
                      <button onClick={() => openDoctorModal(doc)} className="btn-sweep btn-sweep-outline flex-1 py-2.5 rounded-lg text-xs font-semibold">{dict.btnProfile}</button>
                      <button onClick={() => openBookModal(doc.displayName)} className="btn-sweep btn-sweep-primary flex-1 py-2.5 rounded-lg text-xs font-semibold">{dict.btnConsult}</button>
                    </div>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom Appointment CTA Band */}
      <section className="py-14 bg-med-950 text-white relative overflow-hidden">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -top-24 right-0 w-[400px] h-[400px] rounded-full bg-sky-500/15 blur-3xl"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-sky-300 mb-1.5">
              {lang === 'en' ? 'Ready to Feel Better?' : 'నొప్పి నుండి ఉపశమనం పొందండి'}
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {lang === 'en'
                ? 'Book an OPD Consultation or Call 24/7 Emergency'
                : 'OPD అపాయింట్‌మెంట్ బుక్ చేయండి లేదా 24/7 కాల్ చేయండి'}
            </h2>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link to="/contact" className="btn-sweep btn-sweep-teal inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold">
              <span>{lang === 'en' ? 'Contact & Map' : 'సంప్రదించండి'}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a href="tel:9642219319" className="btn-sweep btn-sweep-sos inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold">
              <PhoneCall className="w-4 h-4" />
              <span>9642 219 319</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
