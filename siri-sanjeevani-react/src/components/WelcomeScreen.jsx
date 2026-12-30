import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

const letters = ['W', 'E', 'L', 'C', 'O', 'M', 'E'];

export default function WelcomeScreen({ onFinish }) {
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setClosing(true), 1500);
    const t2 = setTimeout(() => onFinish?.(), 2050);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [onFinish]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: closing ? 0 : 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      onClick={() => onFinish?.()}
      className="fixed inset-0 z-[100] bg-med-950 text-white flex flex-col items-center justify-center cursor-pointer"
      style={{ pointerEvents: closing ? 'none' : 'auto' }}
    >
      <div
        className="flex items-center overflow-hidden py-2 px-1"
        style={{ fontFamily: "'Cormorant Garamond', Georgia, serif" }}
        aria-label="WELCOME"
      >
        {letters.map((ch, idx) => (
          <motion.span
            key={idx}
            initial={{ opacity: 0, y: 46, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.65,
              delay: idx * 0.075,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="text-5xl sm:text-7xl lg:text-8xl font-bold tracking-[0.22em] inline-block select-none"
          >
            {ch}
          </motion.span>
        ))}
      </div>
      <motion.div
        initial={{ scaleX: 0, opacity: 0 }}
        animate={{ scaleX: 1, opacity: 1 }}
        transition={{ duration: 0.75, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
        className="h-[2px] w-64 sm:w-96 md:w-[30rem] max-w-[82vw] bg-gradient-to-r from-transparent via-blue-400 to-transparent origin-center mt-2.5"
      />
    </motion.div>
  );
}
