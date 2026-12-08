
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, ConfigProvider, Drawer } from 'antd';
import { Menu, ShieldCheck } from 'lucide-react';
import { motion, useScroll, useSpring } from 'motion/react';

import { weddingAudio } from './audio/weddingAudioEngine';
import { AudioControlBar } from './components/AudioControlBar';
import { CoupleStoryChapters } from './components/CoupleStoryChapters';
import { EventsRsvpChapters } from './components/EventsRsvpChapters';
import { GatefoldHero } from './components/GatefoldHero';
import { HeavenlyIntro } from './components/HeavenlyIntro';
import { OrganizerModal } from './components/OrganizerModal';
import { PetalLightCanvas } from './components/PetalLightCanvas';

import { DEFAULT_WEDDING_PROFILE, WEDDING_CHAPTERS } from './data/weddingData';
import type { WeddingProfileConfig } from './types/wedding';

const TOP_NAV_LINKS = [
  { id: 'invitation', label: 'Invitation' },
  { id: 'couple', label: 'Couple' },
  { id: 'story', label: 'Story' },
  { id: 'ceremony', label: 'Ceremony' },
  { id: 'reception', label: 'Reception' },
];

export default function App() {
  const [profile, setProfile] = useState<WeddingProfileConfig>(
    DEFAULT_WEDDING_PROFILE
  );

  const [sealBroken, setSealBroken] = useState(false);
  const [introComplete, setIntroComplete] = useState(false);

  const [fireworkBurstKey, setFireworkBurstKey] = useState(0);
  const [activeChapterIndex, setActiveChapterIndex] = useState(0);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [organizerOpen, setOrganizerOpen] = useState(false);

  const [audioInitialized, setAudioInitialized] = useState(false);
  const [muted, setMuted] = useState(false);
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [volume, setVolume] = useState(0.45);

  const { scrollYProgress } = useScroll();

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  const guestName = useMemo(() => {
    if (typeof window === 'undefined') return null;

    const params = new URLSearchParams(window.location.search);
    const raw = params.get('guest');

    if (!raw) return null;

    const trimmed = raw.trim();

    return trimmed.length > 0 ? trimmed.slice(0, 80) : null;
  }, []);

  // Load saved couple/venue customizations from server if configured
  useEffect(() => {
    let mounted = true;

    fetch('/api/wedding')
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (data: {
          settings?: Partial<WeddingProfileConfig> | null;
        } | null) => {
          if (mounted && data?.settings) {
            setProfile((prev) => ({ ...prev, ...data.settings }));
          }
        }
      )
      .catch(() => {
        // Fallback to default couple profile silently
      });

    return () => {
      mounted = false;
    };
  }, []);

  // Lock body scrolling strictly until the red wax seal is clicked
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;

    if (!sealBroken) {
      document.body.style.overflow = 'hidden';
      window.scrollTo(0, 0);
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [sealBroken]);

  // Observe scrolled chapters once unsealed to sync top nav highlight and acoustic worship mood
  useEffect(() => {
    if (!sealBroken) return;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-chapter-index]')
    );

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        let bestEntry: IntersectionObserverEntry | null = null;

        for (const entry of entries) {
          if (entry.isIntersecting) {
            if (
              !bestEntry ||
              entry.intersectionRatio > bestEntry.intersectionRatio
            ) {
              bestEntry = entry;
            }
          }
        }

        if (bestEntry) {
          const idx = Number(
            bestEntry.target.getAttribute('data-chapter-index')
          );

          if (Number.isInteger(idx)) {
            setActiveChapterIndex(idx);
            weddingAudio.setSlide(idx);
          }
        }
      },
      {
        rootMargin: '-25% 0px -45% 0px',
        threshold: [0.1, 0.35, 0.65],
      }
    );

    sections.forEach((sec) => observer.observe(sec));

    return () => observer.disconnect();
  }, [sealBroken]);

  const scrollToChapter = useCallback((sectionId: string) => {
    setMobileMenuOpen(false);

    const el = document.getElementById(sectionId);

    if (el) {
      el.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  }, []);

  const handleBreakSeal = useCallback(() => {
    setSealBroken(true);
    setFireworkBurstKey((prev) => prev + 1);

    weddingAudio.startFromInteraction(0);
    weddingAudio.playSealBreak();

    setAudioInitialized(true);
  }, []);

  const handleReplayCelebration = useCallback(() => {
    setFireworkBurstKey((prev) => prev + 1);

    if (audioInitialized) {
      weddingAudio.playConfirmChime();
    }
  }, [audioInitialized]);

  const handleToggleAudio = useCallback(() => {
    if (!audioInitialized) {
      weddingAudio.startFromInteraction(activeChapterIndex);
      weddingAudio.setMuted(false);

      setAudioInitialized(true);
      setMuted(false);

      return;
    }

    const nextMuted = !muted;

    weddingAudio.setMuted(nextMuted);
    setMuted(nextMuted);
  }, [audioInitialized, muted, activeChapterIndex]);

  const handleToggleSfx = useCallback(() => {
    const next = !sfxEnabled;

    weddingAudio.setSfxEnabled(next);
    setSfxEnabled(next);
  }, [sfxEnabled]);

  const handleVolumeChange = useCallback(
    (nextVol: number) => {
      setVolume(nextVol);
      weddingAudio.setVolume(nextVol);

      if (nextVol > 0 && muted) {
        weddingAudio.setMuted(false);
        setMuted(false);
      }
    },
    [muted]
  );

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#B58D3D',
          colorBgBase: '#FBF9F5',
          colorTextBase: '#1C1917',
          colorBorder: '#DFD5C3',
          fontFamily:
            "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
          borderRadius: 6,
        },
      }}
    >
      <div
        className={`wedding-antd-scope relative flex flex-col bg-[#FBF9F5] text-[#1C1917] ${sealBroken ? 'min-h-screen' : 'h-[100dvh] overflow-hidden'
          }`}
      >
        <PetalLightCanvas
          active={sealBroken}
          fireworkBurstKey={fireworkBurstKey}
          density={activeChapterIndex === 6 ? 'celebration' : 'gentle'}
        />

        {/* Header remains hidden until user clicks the red wax seal */}
        {sealBroken && (
          <motion.header
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="sticky top-0 z-30 border-b border-[#E6DFD1] bg-[#FBF9F5]/95 backdrop-blur-md"
          >
            <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-8 px-4 sm:px-6">
              <button
                type="button"
                onClick={() =>
                  window.scrollTo({ top: 0, behavior: 'smooth' })
                }
                className="cursor-pointer font-editorial text-xl font-medium tracking-tight text-[#1C1917] whitespace-nowrap shrink-0 hover:text-[#8F6B24] focus-visible:outline-2 focus-visible:outline-[#B58D3D]"
              >
                The Eternal Promise
              </button>

              <nav className="hidden items-center gap-6 text-sm font-medium text-[#57534E] md:flex">
                {TOP_NAV_LINKS.map((link, idx) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => scrollToChapter(link.id)}
                    className={`cursor-pointer border-b py-1 transition-colors whitespace-nowrap shrink-0 ${activeChapterIndex === idx + 1
                        ? 'border-[#B58D3D] text-[#1C1917]'
                        : 'border-transparent hover:border-[#D6B46C] hover:text-[#1C1917]'
                      }`}
                  >
                    {link.label}
                  </button>
                ))}
              </nav>

              <div className="flex items-center gap-2 shrink-0">
                <Button
                  type="primary"
                  onClick={() => scrollToChapter('rsvp-blessing')}
                  className="hidden h-9 px-5 text-xs font-medium md:inline-flex items-center whitespace-nowrap shrink-0"
                >
                  RSVP Now
                </Button>

                <Button
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open invitation chapters"
                  className="flex h-9 w-9 items-center justify-center border-[#DFD5C3] p-0 md:hidden"
                >
                  <Menu className="h-4 w-4 text-[#1C1917]" />
                </Button>
              </div>
            </div>

            <motion.div
              style={{
                scaleX: smoothProgress,
                transformOrigin: '0% 50%',
              }}
              aria-hidden="true"
              className="h-[2px] w-full bg-[#B58D3D]"
            />
          </motion.header>
        )}

        {/* Main Content: Strictly only Sealed Gatefold Card until sealBroken */}
        <main className="relative z-10 flex-1">
          <GatefoldHero
            profile={profile}
            guestName={guestName}
            sealBroken={sealBroken}
            onBreakSeal={handleBreakSeal}
            onScrollToInvitation={() => scrollToChapter('invitation')}
          />

          {sealBroken && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.45 }}
            >
              <CoupleStoryChapters
                profile={profile}
                guestName={guestName}
                onCountdownReveal={handleReplayCelebration}
              />

              <EventsRsvpChapters
                profile={profile}
                guestName={guestName}
                onReplayCelebration={handleReplayCelebration}
                onOpenOrganizer={() => setOrganizerOpen(true)}
              />
            </motion.div>
          )}
        </main>

        {sealBroken && (
          <AudioControlBar
            activeChapterIndex={activeChapterIndex}
            audioInitialized={audioInitialized}
            muted={muted}
            sfxEnabled={sfxEnabled}
            volume={volume}
            onScrollTop={() =>
              window.scrollTo({ top: 0, behavior: 'smooth' })
            }
            onToggleAudio={handleToggleAudio}
            onToggleSfx={handleToggleSfx}
            onVolumeChange={handleVolumeChange}
            onOpenOrganizer={() => setOrganizerOpen(true)}
          />
        )}

        <Drawer
          open={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          title={
            <span className="font-editorial text-xl font-medium text-[#1C1917]">
              Invitation Chapters
            </span>
          }
          placement="right"
          size="default"
        >
          <div className="flex flex-col gap-2">
            {WEDDING_CHAPTERS.map((chapter) => (
              <button
                key={chapter.id}
                type="button"
                onClick={() => scrollToChapter(chapter.id)}
                className={`flex cursor-pointer items-center justify-between rounded-md border px-3 py-2.5 text-left text-sm transition-colors ${activeChapterIndex === chapter.index
                    ? 'border-[#B58D3D] bg-[#FFFFFF] font-medium text-[#1C1917]'
                    : 'border-transparent text-[#57534E] hover:border-[#E6DFD1] hover:bg-[#FFFFFF]'
                  }`}
              >
                <span>{chapter.label}</span>
                <span className="text-xs text-[#8F6B24]">
                  {chapter.shortTitle}
                </span>
              </button>
            ))}

            <div className="mt-4 border-t border-[#E6DFD1] pt-4">
              <Button
                onClick={() => {
                  setMobileMenuOpen(false);
                  setOrganizerOpen(true);
                }}
                className="flex h-10 w-full items-center justify-center gap-2 border-[#DFD5C3]"
              >
                <ShieldCheck className="h-4 w-4 text-[#B58D3D]" />
                <span>Organizer Portal</span>
              </Button>
            </div>
          </div>
        </Drawer>

        <OrganizerModal
          open={organizerOpen}
          profile={profile}
          onProfileUpdated={setProfile}
          onClose={() => setOrganizerOpen(false)}
        />

        {/* Heavenly Jesus Intro appears before the wedding invitation */}
        {!introComplete && (
          <HeavenlyIntro
            onComplete={() => setIntroComplete(true)}
          />
        )}
      </div>
    </ConfigProvider>
  );
}
