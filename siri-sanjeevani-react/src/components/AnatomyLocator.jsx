import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCw, Box, User } from 'lucide-react';
import Spine3DViewer from './Spine3DViewer';

// Precision anatomical coordinates mapped to studio front/back renders (3:4 aspect)
const frontHotspots = [
  { id: 'headache', x: 50, y: 10.5, labelEn: 'Head / Nerve', labelTe: 'తలనొప్పి', side: 'right' },
  { id: 'neck', x: 50, y: 20.5, labelEn: 'Neck / Cervical', labelTe: 'మెడనొప్పి', side: 'left' },
  { id: 'shoulder', x: 61.5, y: 25.0, labelEn: 'Shoulder Joint', labelTe: 'భుజం నొప్పి', side: 'right' },
  { id: 'other', x: 34.5, y: 39.5, labelEn: 'Elbow & Limb', labelTe: 'మోచేయి & ఇతర', side: 'left' },
  { id: 'knee', x: 56.8, y: 71.5, labelEn: 'Knee Joint', labelTe: 'మోకాలి నొప్పి', side: 'right' },
];

const backHotspots = [
  { id: 'neck', x: 50, y: 19.5, labelEn: 'Cervical Spine', labelTe: 'మెడ వెన్ను', side: 'right' },
  { id: 'shoulder', x: 38.5, y: 25.0, labelEn: 'Scapula / Upper Back', labelTe: 'భుజం భాగం', side: 'left' },
  { id: 'back', x: 50, y: 42.5, labelEn: 'Lumbar / Sciatica', labelTe: 'నడుము నొప్పి', side: 'right' },
  { id: 'knee', x: 43.2, y: 71.0, labelEn: 'Posterior Knee', labelTe: 'మోకాలి వెనుక', side: 'left' },
  { id: 'other', x: 55.2, y: 92.2, labelEn: 'Heel / Plantar', labelTe: 'మడమ నొప్పి', side: 'right' },
];

export default function AnatomyLocator({ categories, activeCat, onSelect, lang }) {
  const [mode, setMode] = useState('spine3d'); // 'spine3d' | 'body'
  const [view, setView] = useState(activeCat === 'back' ? 'back' : 'front');
  const [hoveredId, setHoveredId] = useState(null);
  const stageRef = useRef(null);
  const rafRef = useRef(null);

  useEffect(() => {
    if (activeCat === 'back') {
      setView('back');
    } else if (activeCat === 'knee' || activeCat === 'headache') {
      setView('front');
    }
  }, [activeCat]);

  const activeCategory = categories.find((c) => c.id === activeCat) || categories[0];

  const handleMouseMove = (e) => {
    const el = stageRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * 9.5;
    const ry = (px - 0.5) * 11;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      el.style.transform = `perspective(1200px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      el.style.setProperty('--plate-glare-x', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--plate-glare-y', `${(py * 100).toFixed(1)}%`);
    });
  };

  const handleMouseLeave = () => {
    const el = stageRef.current;
    if (!el) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    el.style.transform = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
  };

  const renderHotspots = (spots, isFrontFace) =>
    spots.map((spot) => {
      const isActive = activeCat === spot.id;
      const isHovered = hoveredId === spot.id;
      const showLabel = isActive || isHovered;
      return (
        <button
          key={`${isFrontFace ? 'f' : 'b'}-${spot.id}`}
          type="button"
          onClick={() => onSelect(spot.id)}
          onMouseEnter={() => setHoveredId(spot.id)}
          onMouseLeave={() => setHoveredId(null)}
          onFocus={() => setHoveredId(spot.id)}
          onBlur={() => setHoveredId(null)}
          style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
          aria-label={lang === 'en' ? `Select ${spot.labelEn}` : `${spot.labelTe} ఎంచుకోండి`}
          className={`anatomy-hotspot ${isActive ? 'is-active' : ''}`}
        >
          <span className="anatomy-hotspot-ring" aria-hidden="true" />
          <span className="anatomy-hotspot-core" aria-hidden="true" />
          <span
            className={`anatomy-tooltip ${
              spot.side === 'left' ? 'right-full mr-2.5' : 'left-full ml-2.5'
            } ${showLabel ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-1 scale-95 pointer-events-none'}`}
          >
            <span className="whitespace-nowrap font-bold text-[11px] leading-none">
              {lang === 'en' ? spot.labelEn : spot.labelTe}
            </span>
          </span>
        </button>
      );
    });

  return (
    <div className="space-y-3">
      {/* Mode Switcher: 3D 360° Spine Model vs Full Body Front/Back Guide */}
      <div className="flex items-center p-1 rounded-xl bg-clinical-100 border border-clinical-200 gap-1">
        <button
          type="button"
          onClick={() => setMode('spine3d')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
            mode === 'spine3d'
              ? 'bg-med-900 text-white shadow-sm'
              : 'text-clinical-700 hover:text-clinical-950 hover:bg-white/60'
          }`}
        >
          <Box className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? '3D Spine (360°)' : '3D వెన్నెముక (360°)'}</span>
        </button>
        <button
          type="button"
          onClick={() => setMode('body')}
          className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-bold transition ${
            mode === 'body'
              ? 'bg-med-900 text-white shadow-sm'
              : 'text-clinical-700 hover:text-clinical-950 hover:bg-white/60'
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>{lang === 'en' ? 'Full Body Guide' : 'పూర్తి శరీర గైడ్'}</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        {mode === 'spine3d' ? (
          <motion.div
            key="spine3d"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
          >
            <Spine3DViewer
              activeCat={activeCat}
              onSelectCategory={onSelect}
              lang={lang}
              heightClass="h-[380px] sm:h-[430px]"
            />
          </motion.div>
        ) : (
          <motion.div
            key="body"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25 }}
            className="rounded-2xl border border-clinical-200 bg-clinical-50/90 p-4 sm:p-5 flex flex-col justify-between shadow-sm"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <div className="text-[10.5px] font-bold uppercase tracking-[0.16em] text-med-700">
                  {lang === 'en' ? 'Interactive Body Guide' : 'నొప్పి ప్రాంతాన్ని ఎంచుకోండి'}
                </div>
                <div className="text-xs text-clinical-600 mt-0.5">
                  {lang === 'en' ? 'Tap a joint to view treatments' : 'చికిత్సల కోసం కీలుపై క్లిక్ చేయండి'}
                </div>
              </div>

              <div className="inline-flex items-center rounded-lg bg-white border border-clinical-200 p-0.5 shadow-xs shrink-0">
                <button
                  type="button"
                  onClick={() => setView('front')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                    view === 'front'
                      ? 'bg-med-900 text-white shadow-xs'
                      : 'text-clinical-600 hover:text-clinical-900'
                  }`}
                >
                  {lang === 'en' ? 'Front' : 'ముందు'}
                </button>
                <button
                  type="button"
                  onClick={() => setView('back')}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-bold transition ${
                    view === 'back'
                      ? 'bg-med-900 text-white shadow-xs'
                      : 'text-clinical-600 hover:text-clinical-900'
                  }`}
                >
                  {lang === 'en' ? 'Back' : 'వెన్ను'}
                </button>
              </div>
            </div>

            <div
              ref={stageRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="anatomy-stage relative mx-auto w-full max-w-[330px] aspect-[3/4] rounded-xl bg-[#f3f6fb] border border-clinical-200/80 shadow-inner"
            >
              <div className={`anatomy-flipper ${view === 'back' ? 'is-flipped' : ''}`}>
                <div className="anatomy-face anatomy-face-front" aria-hidden={view !== 'front'}>
                  <img
                    src="/images/anatomy-front.jpg"
                    alt="Anatomical front view for selecting joint or nerve pain area"
                    className="w-full h-full object-contain select-none pointer-events-none"
                    draggable={false}
                  />
                  <div className="anatomy-hotspots-layer">
                    {renderHotspots(frontHotspots, true)}
                  </div>
                </div>

                <div className="anatomy-face anatomy-face-back" aria-hidden={view !== 'back'}>
                  <img
                    src="/images/anatomy-back.jpg"
                    alt="Anatomical posterior spine view for selecting back or sciatica pain area"
                    className="w-full h-full object-contain select-none pointer-events-none"
                    draggable={false}
                  />
                  <div className="anatomy-hotspots-layer">
                    {renderHotspots(backHotspots, false)}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setView((v) => (v === 'front' ? 'back' : 'front'))}
                title={lang === 'en' ? 'Rotate Front / Back View' : 'ముందు / వెన్ను వైపు తిప్పండి'}
                aria-label={lang === 'en' ? 'Rotate anatomical view' : 'శరీర చిత్రాన్ని తిప్పండి'}
                className="absolute bottom-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border border-clinical-200 text-[10.5px] font-bold text-clinical-800 shadow-sm hover:border-med-600 hover:text-med-700 transition"
              >
                <RotateCw className="w-3 h-3" />
                <span>{view === 'front' ? (lang === 'en' ? 'View Back' : 'వెన్ను చూడండి') : (lang === 'en' ? 'View Front' : 'ముందు చూడండి')}</span>
              </button>

              <div className="anatomy-glare pointer-events-none" aria-hidden="true" />
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeCategory.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                className="mt-3.5 rounded-xl bg-white border border-clinical-200 px-3.5 py-2.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />
                    <span className="text-xs font-extrabold text-clinical-900 truncate">
                      {lang === 'en' ? activeCategory.en : activeCategory.te}
                    </span>
                  </div>
                  <div className={`text-[11px] text-slate-500 mt-0.5 truncate ${lang === 'en' ? 'font-telugu' : ''}`}>
                    {lang === 'en' ? activeCategory.te : activeCategory.en}
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[11px] font-bold text-med-700">
                    {activeCategory.causes.length} {lang === 'en' ? 'Conditions' : 'సమస్యలు'}
                  </div>
                  <div className="text-[10.5px] text-slate-500">
                    {activeCategory.treatments.length} {lang === 'en' ? 'Treatments' : 'చికిత్సలు'}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
