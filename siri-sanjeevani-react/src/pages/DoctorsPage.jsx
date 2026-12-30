import { motion } from 'framer-motion';
import { CalendarCheck, Globe, Clock, Award, CheckCircle2, PhoneCall } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import TiltCard from '../components/TiltCard';

const focusMap = {
  sanjeev: [
    'Fracture & Trauma Surgery',
    'Arthroscopy & Sports Injury',
    'Joint Replacement (Arthroplasty)',
    'Spine & Disc Pain Care',
    'PRP & Regenerative Therapy',
  ],
  sireesha: [
    'Ultrasound-Guided Nerve Blocks',
    'C-Arm Guided Epidurals',
    'Radio Frequency Ablation (RFA)',
    'Medical Ozone (O₃) Therapy',
    'Chronic & Cancer Pain Relief',
  ],
};

export default function DoctorsPage({ dict, lang, doctors, openDoctorModal, openBookModal }) {
  return (
    <div>
      <PageBanner
        tag={dict.doctorsTag}
        title={dict.doctorsTitle}
        subtitle={dict.doctorsSub}
        breadcrumb={dict.navDoctors}
        lang={lang}
      />

      <section className="py-14 sm:py-20 bg-clinical-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8" style={{ perspective: '1200px' }}>
          {doctors.map((doc, idx) => (
            <motion.div
              key={doc.id}
              initial={{ opacity: 0, y: 26, rotateX: 5 }}
              animate={{ opacity: 1, y: 0, rotateX: 0 }}
              transition={{ delay: idx * 0.12, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard
                maxTilt={5.5}
                scale={1.012}
                className="bg-white rounded-3xl border border-clinical-200 overflow-hidden grid md:grid-cols-12 shadow-md hover:shadow-2xl transition"
              >
                <div className={`md:col-span-4 ${doc.bg} p-6 flex items-center justify-center relative`}>
                  <img
                    src={doc.image}
                    alt={doc.name}
                    className="w-56 h-72 md:w-full md:h-80 object-cover object-top rounded-2xl shadow-lg"
                  />
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/95 text-med-900 text-[11px] font-bold shadow-sm">
                    {doc.badge}
                  </span>
                </div>

                <div className="md:col-span-8 p-7 sm:p-10 flex flex-col justify-between gap-6">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-widest text-med-700 mb-1">
                      {lang === 'en' ? 'Senior Consultant' : 'సీనియర్ కన్సల్టెంట్'}
                    </div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold text-clinical-900 tracking-tight">
                      {doc.name}
                    </h2>
                    <p className="text-sm font-telugu text-slate-500 mt-0.5">{doc.telugu}</p>
                    <p className="text-sm font-bold text-med-800 mt-2">{doc.quals}</p>
                    <p className="text-sm font-medium text-clinical-700 mt-1">{doc.role}</p>
                    <p className="text-sm text-clinical-600 mt-4 leading-relaxed max-w-2xl">
                      {doc.bio}
                    </p>

                    {/* Meta Info */}
                    <div className="flex flex-wrap gap-3 mt-5 text-xs font-semibold text-clinical-700">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-clinical-50 border border-clinical-200">
                        <Globe className="w-3.5 h-3.5 text-med-700" />
                        {doc.languages}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-clinical-50 border border-clinical-200">
                        <Clock className="w-3.5 h-3.5 text-med-700" />
                        {doc.mode}
                      </span>
                    </div>

                    {/* Focus tags */}
                    <div className="mt-5">
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                        {lang === 'en' ? 'Clinical Focus Areas' : 'ప్రధాన చికిత్సా విభాగాలు'}
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {(focusMap[doc.id] || []).map((tag) => (
                          <span
                            key={tag}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1 rounded-full bg-med-50 text-med-900 border border-med-100"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600" />
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-4 border-t border-clinical-100">
                    <button
                      onClick={() => openBookModal(doc.displayName)}
                      className="btn-sweep btn-sweep-primary inline-flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-semibold shadow-sm"
                    >
                      <CalendarCheck className="w-4 h-4" />
                      <span>{dict.btnConsult}</span>
                    </button>
                    <button
                      onClick={() => openDoctorModal(doc)}
                      className="btn-sweep btn-sweep-outline inline-flex items-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold"
                    >
                      <Award className="w-4 h-4" />
                      <span>{dict.btnProfile}</span>
                    </button>
                    <a
                      href="tel:9642219319"
                      className="inline-flex items-center gap-1.5 px-4 py-3 rounded-xl text-xs font-bold text-sos-700 bg-sos-50 border border-sos-100 hover:bg-sos-100 transition"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>9642 219 319</span>
                    </a>
                  </div>
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </section>
    </div>
  );
}
