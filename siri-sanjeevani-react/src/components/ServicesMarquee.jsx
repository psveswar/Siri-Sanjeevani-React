import { useState } from 'react';
import { Pause, Play } from 'lucide-react';

const servicesEn = [
  'Orthopaedics',
  'Back Pain & Sciatica',
  'Knee Pain & PRP',
  'Frozen Shoulder',
  'Neck Pain & Spondylosis',
  'Trigeminal RF & Headaches',
  'Nerve Blocks & Epidurals',
  'Radio Frequency Ablation',
  'Ozone (O₃) Therapy',
  'Fracture & Trauma Care',
  'Stitchless Procedures',
  '24/7 Emergency Service',
];

const servicesTe = [
  'ఆర్థోపెడిక్స్',
  'నడుము నొప్పి & సయాటికా',
  'మోకాలి నొప్పి & PRP',
  'ఫ్రోజెన్ షోల్డర్',
  'మెడనొప్పి & స్పాండిలోసిస్',
  'తలనొప్పి & ట్రైజెమినల్ RF',
  'నర్వ్ బ్లాక్స్ & ఎపిడ్యురల్స్',
  'రేడియో ఫ్రీక్వెన్సీ అబ్లేషన్',
  'ఓజోన్ (O₃) థెరపి',
  'విరిగిన ఎముకల చికిత్స',
  'కుట్లు లేని ప్రత్యేక చికిత్సలు',
  '24/7 అత్యవసర సేవలు',
];

function Starburst() {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className="w-5 h-5 sm:w-6 sm:h-6 text-sky-400 shrink-0 mx-6 sm:mx-8">
      <path d="M16 1l2.2 10.2 9.4-4.5-6.2 8.4L31 16l-9.6.9 6.2 8.4-9.4-4.5L16 31l-2.2-10.2-9.4 4.5 6.2-8.4L1 16l9.6-.9-6.2-8.4 9.4 4.5L16 1z" />
    </svg>
  );
}

export default function ServicesMarquee({ lang = 'en' }) {
  const [paused, setPaused] = useState(false);
  const items = lang === 'te' ? servicesTe : servicesEn;

  return (
    <div className="relative w-full bg-med-950 text-white py-4 sm:py-5 overflow-hidden select-none border-y border-white/10">
      <div
        className="marquee-track flex items-center w-max pr-16"
        style={{ animationPlayState: paused ? 'paused' : 'running' }}
      >
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center shrink-0" aria-hidden={dup === 1}>
            {items.map((label, idx) => (
              <div key={`${dup}-${idx}`} className="flex items-center shrink-0">
                <span className="text-lg sm:text-2xl font-bold tracking-tight text-white/95 whitespace-nowrap">
                  {label}
                </span>
                <Starburst />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Accessible Pause / Play Control */}
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-label={paused ? 'Play services ticker' : 'Pause services ticker'}
        className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-med-900/95 border border-white/20 text-white hover:bg-med-700 flex items-center justify-center shadow-lg transition backdrop-blur-sm"
      >
        {paused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}
