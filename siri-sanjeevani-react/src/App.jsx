import { useEffect, useState } from 'react';
import { Routes, Route, NavLink, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar,
  FileText,
  Globe,
  MapPin,
  Menu,
  Phone,
  PhoneCall,
  X,
} from 'lucide-react';
import CustomCursor from './components/CustomCursor';
import WelcomeScreen from './components/WelcomeScreen';
import HomePage from './pages/HomePage';
import DepartmentsPage from './pages/DepartmentsPage';
import DoctorsPage from './pages/DoctorsPage';
import DiagnosticsPage from './pages/DiagnosticsPage';
import PatientsPage from './pages/PatientsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import {
  i18n,
  categories,
  doctors,
  equipment,
  patientGuides,
  carePathways,
  patientFaqs,
} from './data/hospitalData';

const navLinks = [
  { to: '/departments', key: 'navDepts' },
  { to: '/doctors', key: 'navDoctors' },
  { to: '/diagnostics', key: 'navDiag' },
  { to: '/patients', key: 'navPatients' },
  { to: '/about', key: 'navAbout' },
  { to: '/contact', key: 'navContact' },
];

export default function App() {
  const location = useLocation();
  const [lang, setLang] = useState('en');
  const [showWelcome, setShowWelcome] = useState(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState('');
  const [bookingSummary, setBookingSummary] = useState(null);
  const [form, setForm] = useState({
    name: '',
    phone: '',
    doctor: 'Any Available Specialist',
    date: '',
    condition: 'Back Pain / Sciatica',
    notes: '',
  });

  const dict = i18n[lang];

  // Scroll to top cleanly whenever user navigates to a new webpage route
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    setMobileOpen(false);
  }, [location.pathname]);

  // Subtle shadow toggle on sticky header when scrolled (zero color flicker or appearing blue strip)
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const notify = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  const copyNumber = (num) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(num).then(() => notify(`Copied ${num}`));
    } else {
      notify(num);
    }
  };

  const openBookModal = (doctorName = '') => {
    if (doctorName) setForm((prev) => ({ ...prev, doctor: doctorName }));
    setModal({ type: 'book', doctorName });
  };

  const openPortalModal = () => setModal({ type: 'portal' });
  const openDoctorModal = (doc) => setModal({ type: 'doctor', doc });
  const openDeptModal = (cat) => setModal({ type: 'dept', cat });

  const handleFormSubmit = (e) => {
    e.preventDefault();
    setBookingSummary({ ...form });
    notify('Appointment request prepared');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-clinical-900 pb-16 lg:pb-0">
      <CustomCursor />
      {showWelcome && <WelcomeScreen onFinish={() => setShowWelcome(false)} />}

      {/* Unified Sticky Top Bar + Header — always consistently visible at top AND while scrolling */}
      <div
        className={`sticky top-0 z-40 transition-shadow duration-300 ${
          scrolled ? 'shadow-md' : 'shadow-none'
        }`}
      >
        {/* Dark Navy Utility Bar (always docked cleanly, never disappears/reappears unexpectedly) */}
        <div className="bg-med-950 text-slate-200 text-xs border-b border-white/10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
            <div className="flex items-center gap-4 min-w-0">
              <a
                href="tel:9642219319"
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-med-200 transition whitespace-nowrap"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                {dict.utilEmergency}
              </a>
              <span className="hidden md:inline-flex items-center gap-1.5 text-slate-300 truncate">
                <MapPin className="w-3.5 h-3.5 text-med-200 shrink-0" />
                {dict.utilBranch}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={openPortalModal}
                className="inline-flex items-center gap-1.5 text-slate-200 hover:text-white font-medium transition"
              >
                <FileText className="w-3.5 h-3.5 text-med-200" />
                <span className="hidden sm:inline">{dict.utilPortal}</span>
              </button>
              <span className="text-white/20">|</span>
              <button
                onClick={() => setLang((l) => (l === 'en' ? 'te' : 'en'))}
                className="inline-flex items-center gap-1 font-semibold text-med-100 hover:text-white transition"
              >
                <Globe className="w-3.5 h-3.5" />
                {lang === 'en' ? 'తెలుగు' : 'English'}
              </button>
            </div>
          </div>
        </div>

        {/* Main White Navigation Header (no expanding blue scroll bar) */}
        <header className="bg-white border-b border-clinical-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-3 shrink-0 group">
              <div className="w-10 h-10 rounded-xl bg-med-900 text-white flex items-center justify-center font-extrabold text-lg transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3 shadow-xs">
                +
              </div>
              <div className="leading-tight">
                <div className="text-sm sm:text-[17px] font-extrabold text-clinical-900 tracking-tight">
                  {dict.hospitalName}
                </div>
                <div className="text-[11px] font-medium text-med-700">
                  {dict.hospitalSub}
                </div>
              </div>
            </Link>

            <nav
              aria-label="Primary"
              className="hidden lg:flex items-center gap-6 text-[13.5px] font-semibold text-clinical-600"
            >
              {navLinks.map(({ to, key }) => {
                const isActive = location.pathname === to;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    className={`relative py-1.5 transition ${
                      isActive
                        ? 'text-med-900 font-bold'
                        : 'hover:text-med-700'
                    }`}
                  >
                    {dict[key]}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                        className="absolute left-0 right-0 -bottom-0.5 h-[2.5px] rounded-full bg-med-700"
                      />
                    )}
                  </NavLink>
                );
              })}
            </nav>

            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => openBookModal()}
                className="btn-sweep btn-sweep-primary hidden sm:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap"
              >
                <Calendar className="w-4 h-4" />
                <span>{dict.btnBook}</span>
              </button>
              <button
                onClick={() => setMobileOpen((o) => !o)}
                className="lg:hidden p-2 rounded-lg text-clinical-800 hover:bg-clinical-100"
                aria-label="Menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Mobile Drawer Menu */}
          <AnimatePresence>
            {mobileOpen && (
              <motion.nav
                aria-label="Mobile Navigation"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="lg:hidden border-t border-clinical-200 bg-white overflow-hidden"
              >
                <div className="px-4 py-3 space-y-1">
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                      `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                        isActive
                          ? 'bg-med-50 text-med-900 font-bold'
                          : 'text-clinical-800 hover:bg-clinical-50'
                      }`
                    }
                  >
                    {lang === 'en' ? 'Home' : 'హోమ్'}
                  </NavLink>
                  {navLinks.map(({ to, key }) => (
                    <NavLink
                      key={to}
                      to={to}
                      className={({ isActive }) =>
                        `block px-3.5 py-2.5 rounded-xl text-sm font-semibold transition ${
                          isActive
                            ? 'bg-med-50 text-med-900 font-bold'
                            : 'text-clinical-800 hover:bg-clinical-50'
                        }`
                      }
                    >
                      {dict[key]}
                    </NavLink>
                  ))}
                </div>
              </motion.nav>
            )}
          </AnimatePresence>
        </header>
      </div>

      {/* Main Routed Page Content with Smooth 3D Transition */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <Routes location={location}>
              <Route
                path="/"
                element={
                  <HomePage
                    dict={dict}
                    lang={lang}
                    categories={categories}
                    doctors={doctors}
                    openBookModal={openBookModal}
                    openPortalModal={openPortalModal}
                    openDoctorModal={openDoctorModal}
                  />
                }
              />
              <Route
                path="/departments"
                element={
                  <DepartmentsPage
                    dict={dict}
                    lang={lang}
                    categories={categories}
                    openDeptModal={openDeptModal}
                  />
                }
              />
              <Route
                path="/doctors"
                element={
                  <DoctorsPage
                    dict={dict}
                    lang={lang}
                    doctors={doctors}
                    openDoctorModal={openDoctorModal}
                    openBookModal={openBookModal}
                  />
                }
              />
              <Route
                path="/diagnostics"
                element={
                  <DiagnosticsPage
                    dict={dict}
                    lang={lang}
                    equipment={equipment}
                    openPortalModal={openPortalModal}
                  />
                }
              />
              <Route
                path="/patients"
                element={
                  <PatientsPage
                    dict={dict}
                    lang={lang}
                    patientGuides={patientGuides}
                    carePathways={carePathways}
                    patientFaqs={patientFaqs}
                    openBookModal={openBookModal}
                  />
                }
              />
              <Route path="/about" element={<AboutPage dict={dict} lang={lang} />} />
              <Route
                path="/contact"
                element={
                  <ContactPage
                    dict={dict}
                    lang={lang}
                    form={form}
                    setForm={setForm}
                    handleFormSubmit={handleFormSubmit}
                    bookingSummary={bookingSummary}
                    copyNumber={copyNumber}
                  />
                }
              />
              <Route
                path="*"
                element={
                  <HomePage
                    dict={dict}
                    lang={lang}
                    categories={categories}
                    doctors={doctors}
                    openBookModal={openBookModal}
                    openPortalModal={openPortalModal}
                    openDoctorModal={openDoctorModal}
                  />
                }
              />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Footer with Internal Page Links */}
      <footer className="bg-med-950 text-slate-300 py-10 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-6 text-xs">
          <div className="text-center md:text-left">
            <div className="text-sm font-extrabold text-white">Siri Sanjeevani Hospitals</div>
            <div className="text-slate-400 mt-0.5">
              Arts College Road, Srikakulam - 532 001 • 24/7 Emergency Service
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-slate-300">
            {navLinks.map(({ to, key }) => (
              <Link key={to} to={to} className="hover:text-white transition">
                {dict[key]}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              onClick={() => setShowWelcome(true)}
              className="text-med-200 hover:text-white underline cursor-pointer"
            >
              Replay Intro
            </button>
            <a href="tel:9642219319" className="hover:text-white font-semibold">
              9642 219 319
            </a>
          </div>
        </div>
      </footer>

      {/* Sticky Mobile Bar */}
      <div className="fixed bottom-0 inset-x-0 z-40 lg:hidden bg-white border-t border-clinical-200 px-3 py-2 flex gap-2 shadow-lg">
        <a
          href="tel:9642219319"
          className="btn-sweep btn-sweep-sos flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold"
        >
          <PhoneCall className="w-4 h-4" /> Call 9642 219 319
        </a>
        <button
          onClick={() => openBookModal()}
          className="btn-sweep btn-sweep-primary flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-xs font-bold"
        >
          <Calendar className="w-4 h-4" /> Book Visit
        </button>
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            className="fixed bottom-20 lg:bottom-5 right-5 z-50 bg-clinical-900 text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-lg"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modals */}
      <AnimatePresence>
        {modal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModal(null)}
            className="fixed inset-0 z-50 bg-clinical-900/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.97 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 shadow-2xl border border-clinical-200"
            >
              <div className="flex items-start justify-between mb-4 pb-3 border-b border-clinical-100">
                <h3 className="text-lg font-extrabold text-clinical-900">
                  {modal.type === 'book' && 'Book an Appointment'}
                  {modal.type === 'portal' && 'Patient Portal & Reports'}
                  {modal.type === 'dept' && `${modal.cat.en} (${modal.cat.te})`}
                  {modal.type === 'doctor' && modal.doc.name}
                </h3>
                <button
                  onClick={() => setModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:bg-clinical-100"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {modal.type === 'book' && (
                <div className="space-y-3 text-xs text-clinical-600">
                  {modal.doctorName && (
                    <div className="p-3 rounded-lg bg-med-50 border border-med-200 font-bold text-med-900">
                      Preferred Specialist: {modal.doctorName}
                    </div>
                  )}
                  <p>
                    Call our front desk directly for slot confirmation or fill the routine OPD form on the Contact page.
                  </p>
                  <a
                    href="tel:9642219319"
                    className="btn-sweep btn-sweep-primary w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold"
                  >
                    <Phone className="w-4 h-4" /> Call 9642 219 319
                  </a>
                  <a
                    href="tel:9642319419"
                    className="btn-sweep btn-sweep-outline w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold"
                  >
                    <Phone className="w-4 h-4" /> Call 9642 319 419
                  </a>
                  <Link
                    to="/contact"
                    onClick={() => setModal(null)}
                    className="block text-center text-xs font-bold text-med-700 hover:underline pt-1"
                  >
                    Go to OPD Appointment Form →
                  </Link>
                </div>
              )}

              {modal.type === 'portal' && (
                <div className="space-y-3 text-xs text-clinical-600">
                  <p>
                    Collect X-Ray, ultrasound, and lab reports at hospital reception. Bring your Aarogyasri card or insurance details for verification.
                  </p>
                  <a
                    href="tel:9642219319"
                    className="btn-sweep btn-sweep-primary w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold"
                  >
                    Call Desk: 9642 219 319
                  </a>
                </div>
              )}

              {modal.type === 'dept' && (
                <div className="space-y-3 text-xs">
                  <p className="text-clinical-600">{modal.cat.desc}</p>
                  <ul className="list-disc pl-5 space-y-1">
                    {modal.cat.treatments.map((t, idx) => (
                      <li key={idx}>
                        <strong>{t.en}</strong> —{' '}
                        <span className="font-telugu text-slate-500">{t.te}</span>
                      </li>
                    ))}
                  </ul>
                  <button
                    onClick={() => {
                      setModal(null);
                      openBookModal();
                    }}
                    className="btn-sweep btn-sweep-primary w-full py-2.5 rounded-lg text-xs font-semibold"
                  >
                    Book Consultation
                  </button>
                </div>
              )}

              {modal.type === 'doctor' && (
                <div className="space-y-3 text-xs text-clinical-600">
                  <div className="flex items-center gap-4">
                    <img
                      src={modal.doc.image}
                      alt={modal.doc.name}
                      className="w-16 h-20 object-cover object-top rounded-lg bg-clinical-900"
                    />
                    <div>
                      <div className="font-bold text-med-700">{modal.doc.role}</div>
                      <div className="text-slate-500 font-telugu mt-0.5">{modal.doc.telugu}</div>
                      <div className="mt-1">
                        Languages: <strong>{modal.doc.languages}</strong>
                      </div>
                    </div>
                  </div>
                  <p className="leading-relaxed">{modal.doc.bio}</p>
                  <button
                    onClick={() => {
                      setModal(null);
                      openBookModal(modal.doc.displayName);
                    }}
                    className="btn-sweep btn-sweep-primary w-full py-2.5 rounded-lg text-xs font-semibold"
                  >
                    Book Visit
                  </button>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
