import { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { motion } from 'motion/react';

interface LuxuryImageProps {
  src: string;
  alt: string;
  className?: string;
  aspectClass?: string;
  fallbackTitle: string;
  onInspect?: () => void;
}

export function LuxuryImage({
  src,
  alt,
  className = '',
  aspectClass = 'aspect-[4/3]',
  fallbackTitle,
  onInspect,
}: LuxuryImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center border border-[#E6DFD1] bg-gradient-to-br from-[#FBF9F5] via-[#F4EFE6] to-[#EDE4D3] p-6 text-center ${aspectClass} ${className}`}
      >
        <ChristianCrossEmblem className="mb-3 h-7 w-7 text-[#B58D3D]" />
        <p className="font-editorial text-lg text-[#1C1917]">{fallbackTitle}</p>
      </div>
    );
  }

  if (onInspect) {
    return (
      <button
        type="button"
        onClick={onInspect}
        aria-label={`Inspect photograph: ${alt}`}
        className={`group relative block w-full cursor-pointer overflow-hidden bg-[#F4EFE6] text-left focus-visible:outline-2 focus-visible:outline-[#B58D3D] ${aspectClass} ${className}`}
      >
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full border border-[#E7C982]/70 bg-[#1C1917]/65 text-[#FBF9F5] opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
        >
          <ZoomIn className="h-3.5 w-3.5" />
        </span>
      </button>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#F4EFE6] ${aspectClass} ${className}`}>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-700 ease-out"
      />
    </div>
  );
}

export function ChristianCrossEmblem({ className = 'h-8 w-8 text-[#B58D3D]' }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" aria-hidden="true" className={className}>
      <path d="M24 5V43M13 17H35" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="24" cy="17" r="4.5" stroke="currentColor" strokeWidth="1" strokeOpacity="0.45" />
      <path
        d="M17.5 10.5L24 17L30.5 10.5M17.5 23.5L24 17L30.5 23.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeOpacity="0.35"
      />
    </svg>
  );
}

export function GoldFiligreeArch({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 360 88"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none mx-auto h-auto w-full max-w-sm text-[#B58D3D] ${className}`}
    >
      <path
        d="M24 76C54 28 112 10 180 10C248 10 306 28 336 76"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeOpacity="0.55"
      />
      <path
        d="M44 76C70 38 122 22 180 22C238 22 290 38 316 76"
        stroke="currentColor"
        strokeWidth="0.75"
        strokeDasharray="3 4"
        strokeOpacity="0.45"
      />
      <path
        d="M180 4V28M170 15H190"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="180" cy="48" r="3" fill="currentColor" fillOpacity="0.35" />
      <path
        d="M140 48H168M192 48H220"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeOpacity="0.45"
      />
    </svg>
  );
}

export function FloralCornerFiligree({
  position,
}: {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
}) {
  const transformClass =
    position === 'top-right'
      ? 'right-3 top-3 scale-x-[-1]'
      : position === 'bottom-left'
        ? 'bottom-3 left-3 scale-y-[-1]'
        : position === 'bottom-right'
          ? 'bottom-3 right-3 scale-[-1]'
          : 'left-3 top-3';

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute h-12 w-12 text-[#C8A252]/75 sm:h-14 sm:w-14 ${transformClass}`}
    >
      <path
        d="M6 54C6 28 22 8 54 6"
        stroke="currentColor"
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M12 40C14 25 24 14 40 12"
        stroke="currentColor"
        strokeWidth="0.85"
        strokeDasharray="2 3"
      />
      <path
        d="M14 14C18 10 24 11 26 16C21 18 16 18 14 14Z"
        fill="currentColor"
        fillOpacity="0.22"
        stroke="currentColor"
        strokeWidth="0.9"
      />
      <path
        d="M27 9C31 6 36 8 36 12C32 13 28 12 27 9Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <path
        d="M9 27C6 31 8 36 12 36C13 32 12 28 9 27Z"
        fill="currentColor"
        fillOpacity="0.18"
        stroke="currentColor"
        strokeWidth="0.8"
      />
      <circle cx="8" cy="8" r="2.2" fill="currentColor" fillOpacity="0.5" />
    </svg>
  );
}

export function AnimatedCalligraphicMonogram({
  brideInitial,
  groomInitial,
}: {
  brideInitial: string;
  groomInitial: string;
}) {
  return (
    <div className="relative mx-auto flex h-28 w-44 items-center justify-center">
      <svg
        viewBox="0 0 180 112"
        fill="none"
        aria-hidden="true"
        className="absolute inset-0 h-full w-full text-[#B58D3D]"
      >
        <motion.ellipse
          cx="90"
          cy="56"
          rx="76"
          ry="44"
          stroke="currentColor"
          strokeWidth="1.2"
          initial={{ pathLength: 0, opacity: 0.2 }}
          whileInView={{ pathLength: 1, opacity: 0.8 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.ellipse
          cx="90"
          cy="56"
          rx="68"
          ry="37"
          stroke="currentColor"
          strokeWidth="0.7"
          strokeOpacity="0.45"
          initial={{ pathLength: 0, opacity: 0.1 }}
          whileInView={{ pathLength: 1, opacity: 0.6 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 1.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        />
        <motion.path
          d="M90 6V22M84 13H96"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.35 }}
        />
      </svg>

      <motion.span
        initial={{ opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, delay: 0.25 }}
        className="relative z-10 font-editorial text-3xl font-medium italic tracking-widest text-[#1C1917]"
      >
        {brideInitial} <span className="text-[#B58D3D]">&amp;</span> {groomInitial}
      </motion.span>
    </div>
  );
}

export function FloralHairlineDivider({ className = 'my-4' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-gradient-to-r from-transparent to-[#D6B46C]" />
      <svg viewBox="0 0 32 16" fill="none" className="h-4 w-8 text-[#B58D3D]">
        <path
          d="M16 2C17.5 5.5 19.5 7 23 8C19.5 9 17.5 10.5 16 14C14.5 10.5 12.5 9 9 8C12.5 7 14.5 5.5 16 2Z"
          stroke="currentColor"
          strokeWidth="1"
          fill="rgba(181,141,61,0.12)"
        />
        <circle cx="4" cy="8" r="1.2" fill="currentColor" fillOpacity="0.6" />
        <circle cx="28" cy="8" r="1.2" fill="currentColor" fillOpacity="0.6" />
      </svg>
      <span className="h-px w-16 bg-gradient-to-l from-transparent to-[#D6B46C]" />
    </div>
  );
}

export function InterlockingRingsEmblem({ animateJoin = true }: { animateJoin?: boolean }) {
  return (
    <div className="relative flex h-20 items-center justify-center" aria-hidden="true">
      <svg viewBox="0 0 140 68" fill="none" className="h-16 w-36 overflow-visible">
        <motion.g
          initial={animateJoin ? { x: -16, opacity: 0.35 } : false}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <circle cx="54" cy="34" r="20" stroke="#B58D3D" strokeWidth="2.5" />
          <circle cx="54" cy="34" r="17" stroke="#E5CC8D" strokeWidth="0.9" />
        </motion.g>

        <motion.g
          initial={animateJoin ? { x: 16, opacity: 0.35 } : false}
          whileInView={{ x: 0, opacity: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
        >
          <circle cx="86" cy="34" r="20" stroke="#9E782F" strokeWidth="2.5" />
          <circle cx="86" cy="34" r="17" stroke="#E5CC8D" strokeWidth="0.9" />
          <path d="M86 9L89 14L86 19L83 14Z" fill="#FBF9F5" stroke="#B58D3D" strokeWidth="1" />
        </motion.g>
      </svg>
    </div>
  );
}
