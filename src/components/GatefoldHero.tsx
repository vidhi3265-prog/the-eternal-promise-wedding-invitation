import { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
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

export function GatefoldHero({
  profile,
  guestName,
  sealBroken,
  onBreakSeal,
  onScrollToInvitation,
}: GatefoldHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const imageParallax = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);

  const brideFirst = profile.brideFullName.split(' ')[0] || 'Hannah';
  const groomFirst = profile.groomFullName.split(' ')[0] || 'Daniel';
  const monogram = `${brideFirst[0] || 'H'} & ${groomFirst[0] || 'D'}`;

  const salutation = guestName
    ? `Dear ${guestName}, you are warmly invited to celebrate with us.`
    : 'Together with our families, we warmly invite you to share in our sacred day.';

  return (
    <section
      id="welcome"
      data-chapter-index="0"
      ref={heroRef}
      className={`relative flex w-full items-center justify-center overflow-hidden bg-[#161310] px-4 sm:px-8 ${
        sealBroken ? 'min-h-[calc(100vh-3.5rem)] py-12' : 'h-[100dvh] py-6'
      }`}
    >
      {/* Parallax Cathedral Floral Background */}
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

      {/* Ornamental Laser-Cut Gatefold Doors */}
      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ x: sealBroken ? '-102%' : '0%', opacity: sealBroken ? 0.35 : 1 }}
        transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/2 border-r border-[#C8A252]/70 bg-gradient-to-r from-[#F6F0E4] via-[#FBF8F1] to-[#EFE6D5] shadow-[12px_0_40px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-4 right-2 rounded-l-xl border border-[#D8BE82]/60" />
        <div className="absolute inset-y-12 right-6 w-px bg-gradient-to-b from-transparent via-[#C8A252]/55 to-transparent" />
      </motion.div>

      <motion.div
        aria-hidden="true"
        initial={false}
        animate={{ x: sealBroken ? '102%' : '0%', opacity: sealBroken ? 0.35 : 1 }}
        transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute inset-y-0 right-0 z-20 w-1/2 border-l border-[#C8A252]/70 bg-gradient-to-l from-[#F6F0E4] via-[#FBF8F1] to-[#EFE6D5] shadow-[-12px_0_40px_rgba(0,0,0,0.28)]"
      >
        <div className="absolute inset-4 left-2 rounded-r-xl border border-[#D8BE82]/60" />
        <div className="absolute inset-y-12 left-6 w-px bg-gradient-to-b from-transparent via-[#C8A252]/55 to-transparent" />
      </motion.div>

      {/* Center Content */}
      <div className="relative z-30 mx-auto max-w-2xl text-center">
        {!sealBroken ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65 }}
            className="gold-shimmer-card relative rounded-xl border border-[#DFD2B8] bg-[#FBF9F5]/95 px-6 py-9 shadow-[0_24px_60px_-20px_rgba(28,25,23,0.26)] backdrop-blur-sm sm:px-14 sm:py-12"
          >
            <FloralCornerFiligree position="top-left" />
            <FloralCornerFiligree position="top-right" />
            <FloralCornerFiligree position="bottom-left" />
            <FloralCornerFiligree position="bottom-right" />

            <div className="relative z-10">
              <GoldFiligreeArch className="mb-1" />

              <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#8F6B24]">
                The Eternal Promise
              </p>

              <h1 className="mt-3 font-editorial text-4xl font-medium tracking-tight text-[#1C1917] sm:text-6xl">
                <span className="italic">{brideFirst}</span>{' '}
                <span className="text-[#B58D3D]">&amp;</span>{' '}
                <span className="italic">{groomFirst}</span>
              </h1>

              <FloralHairlineDivider className="my-5" />

              <p className="mx-auto max-w-md text-sm leading-relaxed text-[#44403C] sm:text-base">
                {salutation}
              </p>

              <p className="mt-2 text-xs tracking-[0.16em] uppercase text-[#78716C] tabular-nums">
                {profile.weddingDateDisplay}
              </p>

              {/* Glowing Crimson Red Wax Seal Trigger */}
              <div className="mt-8 flex flex-col items-center">
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="wax-seal-halo pointer-events-none absolute -inset-3 rounded-full bg-radial from-[#E7C982]/55 via-[#C8A252]/25 to-transparent blur-sm"
                  />
                  <motion.button
                    type="button"
                    onClick={onBreakSeal}
                    whileHover={{ scale: 1.06 }}
                    whileTap={{ scale: 0.94 }}
                    aria-label="Click red wax seal to open wedding invitation and unlock scrolling"
                    className="group relative flex h-24 w-24 cursor-pointer items-center justify-center rounded-full border-2 border-[#E3B76B] bg-gradient-to-br from-[#A61C28] via-[#88131E] to-[#5B0A12] text-[#FBF4E4] shadow-[0_14px_34px_-6px_rgba(120,16,26,0.65)] transition-shadow hover:shadow-[0_18px_42px_-4px_rgba(148,22,34,0.85)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B58D3D]"
                  >
                    <span className="pointer-events-none absolute inset-1.5 rounded-full border border-[#F0D38C]/55" />
                    <span className="flex flex-col items-center">
                      <ChristianCrossEmblem className="h-4 w-4 text-[#F0D38C]" />
                      <span className="mt-0.5 font-editorial text-lg font-semibold italic tracking-wider text-[#FFF6E3]">
                        {monogram}
                      </span>
                    </span>
                  </motion.button>
                </div>

                <span className="mt-5 text-xs font-medium tracking-[0.18em] uppercase text-[#88131E]">
                  Click Red Wax Seal to Open
                </span>
                <span className="mt-1 text-xs text-[#78716C]">
                  Reveals golden fireworks, opening doors &amp; acoustic worship music
                </span>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.85, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="px-4 py-8 text-[#FBF9F5]"
          >
            <ChristianCrossEmblem className="mx-auto mb-4 h-9 w-9 text-[#E7C982]" />

            <p className="text-xs font-medium tracking-[0.26em] uppercase text-[#E7C982]">
              A Sacred Christian Union
            </p>

            <h1 className="mt-4 font-editorial text-5xl font-medium tracking-tight text-[#FFFFFF] sm:text-7xl">
              <span className="italic">{brideFirst}</span>{' '}
              <span className="text-[#E7C982]">&amp;</span>{' '}
              <span className="italic">{groomFirst}</span>
            </h1>

            <p className="mx-auto mt-5 max-w-lg text-base leading-relaxed text-[#EFE8DA]">
              {salutation}
            </p>

            <p className="mt-3 text-xs tracking-[0.18em] uppercase text-[#D6C7AE] tabular-nums">
              {profile.weddingDateDisplay} · {profile.ceremonyVenue}
            </p>

            <div className="mt-10 flex flex-col items-center">
              <button
                type="button"
                onClick={onScrollToInvitation}
                className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#E7C982]/60 bg-[#1C1814]/70 px-6 py-3 text-xs font-medium tracking-[0.18em] uppercase text-[#FBF9F5] backdrop-blur-sm transition-colors hover:border-[#E7C982] hover:bg-[#B58D3D] hover:text-[#1C1917]"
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
