
import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

import { WEDDING_ASSETS } from '../data/weddingData';
import type { WeddingProfileConfig } from '../types/wedding';

import {
  ChristianCrossEmblem,
  FloralCornerFiligree,
  FloralHairlineDivider,
  GoldFiligreeArch,
  LuxuryImage,
} from './WeddingMotifs';

interface GatefoldHeroProps {
  profile: WeddingProfileConfig;
  guestName: string | null;
  sealBroken: boolean;
  onBreakSeal: () => void;
  onScrollToInvitation: () => void;
}

const GOLD_PARTICLES = [
  { left: '8%', top: '18%', delay: 0, duration: 5 },
  { left: '18%', top: '72%', delay: 1, duration: 6 },
  { left: '28%', top: '30%', delay: 2, duration: 5 },
  { left: '42%', top: '85%', delay: 0.5, duration: 7 },
  { left: '58%', top: '14%', delay: 1.5, duration: 6 },
  { left: '72%', top: '68%', delay: 2.5, duration: 5 },
  { left: '84%', top: '28%', delay: 0.8, duration: 7 },
  { left: '93%', top: '78%', delay: 1.8, duration: 6 },
  { left: '12%', top: '48%', delay: 2.2, duration: 5 },
  { left: '88%', top: '48%', delay: 0.3, duration: 6 },
  { left: '50%', top: '8%', delay: 1.2, duration: 7 },
  { left: '36%', top: '62%', delay: 2.8, duration: 5 },
];

export function GatefoldHero({
  profile,
  guestName,
  sealBroken,
  onBreakSeal,
  onScrollToInvitation,
}: GatefoldHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(max-width: 639px)');

    const updateScreenSize = () => {
      setIsMobile(mediaQuery.matches);
    };

    updateScreenSize();
    mediaQuery.addEventListener('change', updateScreenSize);

    return () => {
      mediaQuery.removeEventListener('change', updateScreenSize);
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const imageParallax = useTransform(
    scrollYProgress,
    [0, 1],
    ['0%', shouldReduceMotion ? '0%' : '14%']
  );

  const brideFirst = profile.brideFullName.split(' ')[0] || 'Hannah';
  const groomFirst = profile.groomFullName.split(' ')[0] || 'Daniel';

  const monogram = `${brideFirst[0] || 'H'} & ${groomFirst[0] || 'D'}`;

  const salutation = guestName
    ? `Dear ${guestName}, you are warmly invited to celebrate with us.`
    : 'Together with our families, we warmly invite you to share in our sacred day.';

  const particles = isMobile
    ? GOLD_PARTICLES.slice(0, 5)
    : GOLD_PARTICLES;

  const gentleTransition = (duration: number, delay = 0) => ({
    duration: shouldReduceMotion ? 0 : duration,
    delay: shouldReduceMotion ? 0 : delay,
    repeat: shouldReduceMotion ? 0 : Infinity,
    ease: 'easeInOut' as const,
  });

  return (
    <section
      id="welcome"
      data-chapter-index="0"
      ref={heroRef}
      className={`relative flex min-h-[100dvh] w-full items-center justify-center overflow-hidden bg-[#161310] px-3 py-6 sm:px-8 sm:py-10 ${sealBroken ? 'sm:min-h-[calc(100vh-3.5rem)]' : ''
        }`}
    >
      {/* Cathedral background */}
      <motion.div
        style={{ y: imageParallax }}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 scale-105"
      >
        <LuxuryImage
          src={WEDDING_ASSETS.churchEntrance}
          alt="Sunlit stone cathedral doors framed with ivory roses"
          aspectClass="h-full w-full"
          fallbackTitle={profile.ceremonyVenue}
        />

        <div className="absolute inset-0 bg-gradient-to-b from-[#14110E]/75 via-[#14110E]/55 to-[#14110E]/88" />
      </motion.div>

      {/* Animated golden atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
      >
        {/* Main champagne glow */}
        <motion.div
          className="absolute left-1/2 top-1/2 h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#E8C77F]/20 blur-[75px] sm:h-[520px] sm:w-[520px] sm:blur-[100px]"
          animate={
            shouldReduceMotion
              ? { opacity: 0.4 }
              : {
                scale: [0.9, 1.12, 0.9],
                opacity: [0.35, 0.7, 0.35],
              }
          }
          transition={gentleTransition(7)}
        />

        {/* Left golden glow */}
        <motion.div
          className="absolute -left-20 top-[15%] h-48 w-48 rounded-full bg-[#D7B46A]/15 blur-[80px] sm:h-72 sm:w-72"
          animate={
            shouldReduceMotion
              ? { opacity: 0.3 }
              : {
                x: [0, 35, 0],
                y: [0, 25, 0],
              }
          }
          transition={gentleTransition(10)}
        />

        {/* Right golden glow */}
        <motion.div
          className="absolute -right-20 bottom-[12%] h-48 w-48 rounded-full bg-[#F5E2B4]/15 blur-[80px] sm:h-72 sm:w-72"
          animate={
            shouldReduceMotion
              ? { opacity: 0.3 }
              : {
                x: [0, -30, 0],
                y: [0, -25, 0],
              }
          }
          transition={gentleTransition(9)}
        />

        {/* Floating golden particles */}
        {particles.map((particle, index) => (
          <motion.span
            key={index}
            className="absolute block rounded-full bg-[#F6D994] shadow-[0_0_10px_3px_rgba(231,201,130,0.45)]"
            style={{
              left: particle.left,
              top: particle.top,
              width: 3,
              height: 3,
            }}
            animate={
              shouldReduceMotion
                ? { opacity: 0.5 }
                : {
                  y: [0, -15, 0],
                  x: [0, index % 2 === 0 ? 6 : -6, 0],
                  opacity: [0.2, 0.8, 0.2],
                  scale: [0.8, 1.2, 0.8],
                }
            }
            transition={gentleTransition(
              particle.duration,
              particle.delay
            )}
          />
        ))}

        {/* Moving golden light sweep */}
        {!shouldReduceMotion && (
          <motion.div
            className="absolute -left-1/2 top-0 h-full w-1/3 rotate-12 bg-gradient-to-r from-transparent via-[#F6E5B8]/10 to-transparent"
            animate={{ x: ['0vw', '180vw'] }}
            transition={{
              duration: 12,
              repeat: Infinity,
              ease: 'linear',
              repeatDelay: 3,
            }}
          />
        )}
      </div>

      {/* Left gatefold door */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          x: sealBroken ? '-102%' : '0%',
          opacity: sealBroken ? 0.35 : 1,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 1.35,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#C8A252]/70 bg-gradient-to-r from-[#F6F0E4] via-[#FBF8F1] to-[#EFE6D5] shadow-[12px_0_40px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-3 right-2 rounded-l-xl border border-[#D8BE82]/60 sm:inset-4" />
        <div className="absolute inset-y-12 right-6 w-px bg-gradient-to-b from-transparent via-[#C8A252]/55 to-transparent" />
      </motion.div>

      {/* Right gatefold door */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{
          x: sealBroken ? '102%' : '0%',
          opacity: sealBroken ? 0.35 : 1,
        }}
        transition={{
          duration: shouldReduceMotion ? 0 : 1.35,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#C8A252]/70 bg-gradient-to-l from-[#F6F0E4] via-[#FBF8F1] to-[#EFE6D5] shadow-[-12px_0_40px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-3 left-2 rounded-r-xl border border-[#D8BE82]/60 sm:inset-4" />
        <div className="absolute inset-y-12 left-6 w-px bg-gradient-to-b from-transparent via-[#C8A252]/55 to-transparent" />
      </motion.div>

      {/* Main invitation */}
      <div className="relative z-30 mx-auto w-full max-w-[580px]">
        {!sealBroken ? (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.9,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="gold-shimmer-card relative overflow-hidden rounded-xl border border-[#D9BD80] bg-[#FBF9F5]/95 px-5 py-7 shadow-[0_24px_80px_-18px_rgba(231,201,130,0.35)] backdrop-blur-md sm:px-14 sm:py-12"
          >
            {/* Moving card highlight */}
            {!shouldReduceMotion && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute -left-1/2 top-0 h-full w-1/2 rotate-12 bg-gradient-to-r from-transparent via-white/35 to-transparent"
                animate={{ x: ['0%', '350%'] }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: 'linear',
                  repeatDelay: 3,
                }}
              />
            )}

            <div className="pointer-events-none absolute inset-2 rounded-lg border border-[#D8BE82]/35 sm:inset-3" />

            <FloralCornerFiligree position="top-left" />
            <FloralCornerFiligree position="top-right" />
            <FloralCornerFiligree position="bottom-left" />
            <FloralCornerFiligree position="bottom-right" />

            <div className="relative z-10">
              <GoldFiligreeArch className="mb-1" />

              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#8F6B24] sm:text-xs sm:tracking-[0.24em]">
                The Eternal Promise
              </p>

              <h1 className="mt-3 font-editorial text-[2.1rem] font-medium tracking-tight text-[#1C1917] sm:text-6xl">
                <span className="italic">{brideFirst}</span>{' '}
                <span className="text-[#B58D3D]">&amp;</span>{' '}
                <span className="italic">{groomFirst}</span>
              </h1>

              <FloralHairlineDivider className="my-4 sm:my-5" />

              <p className="mx-auto max-w-md text-[13px] leading-relaxed text-[#44403C] sm:text-base">
                {salutation}
              </p>

              <p className="mt-2 text-[10px] uppercase tracking-[0.12em] text-[#78716C] tabular-nums sm:text-xs sm:tracking-[0.16em]">
                {profile.weddingDateDisplay}
              </p>

              {/* Red wax seal */}
              <div className="mt-6 flex flex-col items-center sm:mt-8">
                <div className="relative flex items-center justify-center">
                  <motion.span
                    aria-hidden="true"
                    className="wax-seal-halo pointer-events-none absolute -inset-4 rounded-full bg-radial from-[#E7C982]/60 via-[#C8A252]/25 to-transparent blur-md"
                    animate={
                      shouldReduceMotion
                        ? { opacity: 0.6 }
                        : {
                          scale: [0.9, 1.15, 0.9],
                          opacity: [0.55, 1, 0.55],
                        }
                    }
                    transition={gentleTransition(3)}
                  />

                  <motion.button
                    type="button"
                    onClick={onBreakSeal}
                    whileHover={
                      shouldReduceMotion
                        ? undefined
                        : { scale: 1.07, rotate: -2 }
                    }
                    whileTap={
                      shouldReduceMotion
                        ? undefined
                        : { scale: 0.93 }
                    }
                    aria-label="Click red wax seal to open wedding invitation"
                    className="group relative flex h-[84px] w-[84px] cursor-pointer items-center justify-center rounded-full border-2 border-[#E3B76B] bg-gradient-to-br from-[#B52735] via-[#88131E] to-[#500811] text-[#FBF4E4] shadow-[inset_0_2px_8px_rgba(255,255,255,0.22),inset_0_-8px_12px_rgba(40,0,0,0.35),0_14px_34px_-6px_rgba(120,16,26,0.65)] transition-shadow hover:shadow-[0_18px_42px_-4px_rgba(148,22,34,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B58D3D] sm:h-24 sm:w-24"
                  >
                    <span className="pointer-events-none absolute inset-1.5 rounded-full border border-[#F0D38C]/55" />

                    <span className="flex flex-col items-center">
                      <ChristianCrossEmblem className="h-4 w-4 text-[#F0D38C]" />

                      <span className="mt-0.5 font-editorial text-base font-semibold italic tracking-wider text-[#FFF6E3] sm:text-lg">
                        {monogram}
                      </span>
                    </span>
                  </motion.button>
                </div>

                <span className="mt-4 text-[10px] font-medium uppercase tracking-[0.14em] text-[#88131E] sm:mt-5 sm:text-xs sm:tracking-[0.18em]">
                  Click Red Wax Seal to Open
                </span>

                <span className="mt-1 max-w-[270px] text-center text-[10px] leading-relaxed text-[#78716C] sm:max-w-none sm:text-xs">
                  Reveals golden fireworks, opening doors &amp; acoustic worship music
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{
              duration: shouldReduceMotion ? 0 : 0.85,
              delay: shouldReduceMotion ? 0 : 0.25,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="px-4 py-8 text-center text-[#FBF9F5]"
          >
            <ChristianCrossEmblem className="mx-auto mb-4 h-9 w-9 text-[#E7C982]" />

            <p className="text-xs font-medium uppercase tracking-[0.26em] text-[#E7C982]">
              A Sacred Christian Union
            </p>

            <h1 className="mt-4 font-editorial text-5xl font-medium tracking-tight text-white sm:text-7xl">
              <span className="italic">{brideFirst}</span>{' '}
              <span className="text-[#E7C982]">&amp;</span>{' '}
              <span className="italic">{groomFirst}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-[#EFE8DA]">
              {salutation}
            </p>

            <p className="mt-3 text-xs uppercase tracking-[0.18em] text-[#D6C7AE] tabular-nums">
              {profile.weddingDateDisplay} · {profile.ceremonyVenue}
            </p>

            <div className="mt-10 flex flex-col items-center">
              <button
                type="button"
                onClick={onScrollToInvitation}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E7C982]/60 bg-[#1C1814]/70 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-[#FBF9F5] backdrop-blur-sm transition-colors hover:border-[#E7C982] hover:bg-[#B58D3D] hover:text-[#1C1917]"
              >
                <span>Scroll to Read Invitation</span>
                <ChevronDown className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
