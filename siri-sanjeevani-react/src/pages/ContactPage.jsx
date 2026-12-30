import { motion } from 'framer-motion';
import { AlertCircle, ExternalLink, MapPin, Phone, Clock } from 'lucide-react';
import PageBanner from '../components/PageBanner';
import TiltCard from '../components/TiltCard';

export default function ContactPage({
  dict,
  lang,
  form,
  setForm,
  handleFormSubmit,
  bookingSummary,
  copyNumber,
}) {
  return (
    <div>
      <PageBanner
        tag={dict.contactTag}
        title={dict.contactTitle}
        subtitle={
          lang === 'en'
            ? 'Ramakrishna Nagar Colony, Arts College Road, Opp: Current Office, Srikakulam - 532 001. 24/7 emergency fracture & trauma desk.'
            : 'రామకృష్ణ నగర్ కాలనీ, ఆర్ట్స్ కాలేజ్ రోడ్, కరెంట్ ఆఫీస్ ఎదురుగా, శ్రీకాకుళం - 532 001. 24/7 అత్యవసర సేవలు.'
        }
        breadcrumb={dict.navContact}
        lang={lang}
      />

      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10 p-5 rounded-2xl bg-sos-50 border border-sos-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-sos-700 shrink-0 mt-0.5" />
              <div className="text-xs sm:text-sm text-sos-800">
                <strong>For fractures, accidents, or acute emergencies:</strong> Please call{' '}
                <a href="tel:9642219319" className="underline font-bold">
                  9642 219 319
                </a>{' '}
                directly rather than submitting a routine form.
              </div>
            </div>
            <a
              href="tel:9642219319"
              className="btn-sweep btn-sweep-sos px-5 py-2.5 rounded-xl text-xs font-bold text-center whitespace-nowrap"
            >
              Call 24/7 SOS
            </a>
          </div>

          <div className="grid lg:grid-cols-12 gap-10" style={{ perspective: '1000px' }}>
            <div className="lg:col-span-5 space-y-4">
              <TiltCard maxTilt={6.5} className="rounded-2xl">
                <div className="equip-card p-5 rounded-2xl border border-clinical-200 bg-clinical-50 text-sm text-clinical-700 space-y-2">
                  <div className="flex items-center gap-2 font-extrabold text-clinical-900">
                    <MapPin className="w-4 h-4 text-med-700" />
                    <span>{lang === 'en' ? 'Hospital Address' : 'చిరునామా'}</span>
                  </div>
                  <p className="leading-relaxed">
                    Ramakrishna Nagar Colony, Arts College Road,
                    <br />
                    Opp: Current Office, Srikakulam - 532 001
                  </p>
                  <a
                    href="https://www.google.com/maps/search/?api=1&query=Siri+Sanjeevani+Hospitals+Arts+College+Road+Srikakulam+532001"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-med-700 hover:underline"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> Open in Google Maps
                  </a>
                </div>
              </TiltCard>

              {['9642219319', '9642319419'].map((num) => (
                <TiltCard key={num} maxTilt={6} className="rounded-xl">
                  <div className="flex items-center justify-between bg-clinical-50 px-5 py-3.5 rounded-xl border border-clinical-200">
                    <div className="flex items-center gap-2.5">
                      <Phone className="w-4 h-4 text-med-700" />
                      <a href={`tel:${num}`} className="font-extrabold text-clinical-900">
                        {num.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}
                      </a>
                    </div>
                    <button
                      onClick={() => copyNumber(num)}
                      className="text-xs font-bold text-med-700 hover:underline"
                    >
                      Copy
                    </button>
                  </div>
                </TiltCard>
              ))}

              <div className="p-5 rounded-2xl border border-clinical-200 bg-med-50/50 text-xs text-clinical-700 space-y-1.5">
                <div className="flex items-center gap-2 font-extrabold text-med-950 text-sm mb-1">
                  <Clock className="w-4 h-4 text-med-700" />
                  <span>{lang === 'en' ? 'Hours & Support' : 'సమయాలు & సహాయం'}</span>
                </div>
                <div>• <strong>Emergency &amp; Trauma:</strong> Open 24 Hours / 7 Days</div>
                <div>• <strong>OPD Consultation:</strong> Call front desk to confirm daily slot timing</div>
                <div>• <strong>Languages:</strong> Telugu &amp; English</div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-clinical-50 border border-clinical-200 rounded-3xl p-6 sm:p-9 shadow-sm">
              <h2 className="text-xl font-extrabold text-clinical-900 mb-2">
                {lang === 'en' ? 'Request an OPD Appointment' : 'OPD అపాయింట్‌మెంట్ అభ్యర్థన'}
              </h2>
              <p className="text-xs text-clinical-600 mb-6">
                {lang === 'en'
                  ? 'Fill in your preferred specialist and date. Our front desk will confirm your slot by phone.'
                  : 'మీ వివరాలను నమోదు చేయండి. మా రిసెప్షన్ బృందం ఫోన్ ద్వారా సమయాన్ని నిర్ధారిస్తుంది.'}
              </p>

              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <input
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Patient Name *"
                    className="px-4 py-3 rounded-xl border border-clinical-200 bg-white text-sm focus:border-med-600 outline-none transition"
                  />
                  <input
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Mobile Number *"
                    className="px-4 py-3 rounded-xl border border-clinical-200 bg-white text-sm focus:border-med-600 outline-none transition"
                  />
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <select
                    value={form.doctor}
                    onChange={(e) => setForm({ ...form, doctor: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-clinical-200 bg-white text-sm focus:border-med-600 outline-none transition"
                  >
                    <option value="Any Available Specialist">Any Available Specialist</option>
                    <option value="Dr. Kare Sanjeev Kumar">Dr. Kare Sanjeev Kumar</option>
                    <option value="Dr. Ejjapureddi Sireesha">Dr. Ejjapureddi Sireesha</option>
                  </select>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="px-4 py-3 rounded-xl border border-clinical-200 bg-white text-sm focus:border-med-600 outline-none transition"
                  />
                </div>
                <textarea
                  rows="3"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Symptoms / Notes (Optional)"
                  className="w-full px-4 py-3 rounded-xl border border-clinical-200 bg-white text-sm focus:border-med-600 outline-none transition"
                />
                <button
                  type="submit"
                  className="btn-sweep btn-sweep-primary px-7 py-3.5 rounded-xl text-sm font-semibold shadow-sm"
                >
                  Request Appointment
                </button>
              </form>

              {bookingSummary && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1"
                >
                  <div className="font-bold text-sm">Appointment Request Prepared</div>
                  <div><strong>Patient:</strong> {bookingSummary.name} ({bookingSummary.phone})</div>
                  <div><strong>Doctor:</strong> {bookingSummary.doctor}</div>
                  {bookingSummary.date && <div><strong>Preferred Date:</strong> {bookingSummary.date}</div>}
                  <div>
                    Call{' '}
                    <a href="tel:9642219319" className="underline font-bold">
                      9642 219 319
                    </a>{' '}
                    to finalize your slot.
                  </div>
                </motion.div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
