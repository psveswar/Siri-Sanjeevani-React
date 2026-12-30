import PageBanner from '../components/PageBanner';
import PatientsSection from '../components/PatientsSection';

export default function PatientsPage({
  dict,
  lang,
  patientGuides,
  carePathways,
  patientFaqs,
  openBookModal,
}) {
  return (
    <div>
      <PageBanner
        tag={dict.resTag}
        title={dict.resTitle}
        subtitle={
          lang === 'en'
            ? 'Clear guidance for first-time visits, cashless Aarogyasri & insurance support, care pathways, and frequently asked patient questions.'
            : 'మొదటి సారి వచ్చే పేషెంట్లకు సూచనలు, ఆరోగ్యశ్రీ / ఇన్సూరెన్స్ సహాయం, చికిత్సా దశలు మరియు తరచుగా అడిగే ప్రశ్నలు.'
        }
        breadcrumb={dict.navPatients}
        lang={lang}
      />

      <PatientsSection
        dict={dict}
        guides={patientGuides}
        pathways={carePathways}
        faqs={patientFaqs}
        lang={lang}
        onBook={openBookModal}
      />
    </div>
  );
}
