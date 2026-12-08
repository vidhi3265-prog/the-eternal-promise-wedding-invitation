import { useRef, useState } from 'react';
import { Button, Modal } from 'antd';
import { BookOpen } from 'lucide-react';
import { motion, useScroll, useTransform } from 'motion/react';
import {
  STORY_MILESTONES,
  type StoryMilestone,
  WEDDING_ASSETS,
  WEDDING_COUPLE,
} from '../data/weddingData';
import type { WeddingProfileConfig } from '../types/wedding';
import { WeddingCountdown } from './WeddingCountdown';
import {
  AnimatedCalligraphicMonogram,
  FloralHairlineDivider,
  GoldFiligreeArch,
  InterlockingRingsEmblem,
  LuxuryImage,
} from './WeddingMotifs';

interface CoupleStoryChaptersProps {
  profile: WeddingProfileConfig;
  guestName: string | null;
  onCountdownReveal?: () => void;
}

interface LightboxPhoto {
  src: string;
  title: string;
  caption: string;
}

export function CoupleStoryChapters({
  profile,
  guestName,
  onCountdownReveal,
}: CoupleStoryChaptersProps) {
  const [selectedMilestone, setSelectedMilestone] = useState<StoryMilestone | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);

  const storyListRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress: storyProgress } = useScroll({
    target: storyListRef,
    offset: ['start 75%', 'end 65%'],
  });
  const threadScaleY = useTransform(storyProgress, [0, 1], [0.08, 1]);

  const verseWords = WEDDING_COUPLE.scriptureOpening.text.split(' ');
  const brideInitial = profile.brideFullName.trim()[0] || 'H';
  const groomInitial = profile.groomFullName.trim()[0] || 'D';

  return (
    <>
      {/* Chapter 2: Wedding Invitation, Animated Monogram & Live Countdown */}
      <section
        id="invitation"
        data-chapter-index="1"
        className="relative border-y border-[#E6DFD1] bg-[#FFFFFF] px-4 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-4xl text-center">
          <GoldFiligreeArch className="mb-2" />

          <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#8F6B24]">
            <span>02</span>
            <span aria-hidden="true">·</span>
            <span>The Wedding Invitation</span>
          </div>

          <div className="mt-5">
            <AnimatedCalligraphicMonogram
              brideInitial={brideInitial}
              groomInitial={groomInitial}
            />
          </div>

          <blockquote className="mx-auto mt-5 max-w-2xl font-editorial text-2xl italic leading-snug text-[#1C1917] sm:text-4xl">
            “
            {verseWords.map((word, idx) => (
              <motion.span
                key={`${word}-${idx}`}
                initial={{ opacity: 0, y: 6 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: 0.35, delay: idx * 0.045 }}
                className="mr-[0.26em] inline-block"
              >
                {word}
              </motion.span>
            ))}
            ”
          </blockquote>

          <p className="mt-3 text-xs font-medium tracking-[0.18em] uppercase text-[#78716C]">
            {WEDDING_COUPLE.scriptureOpening.reference}
          </p>

          <FloralHairlineDivider className="my-8" />

          {guestName && (
            <p className="mb-3 text-sm font-medium text-[#8F6B24]">
              Warmly welcoming {guestName}
            </p>
          )}

          <p className="mx-auto max-w-xl text-sm leading-relaxed text-[#57534E] sm:text-base">
            With the blessing of their parents,{' '}
            <span className="font-medium text-[#1C1917]">{profile.brideParents}</span> and{' '}
            <span className="font-medium text-[#1C1917]">{profile.groomParents}</span>,
            request the honour of your presence at the Holy Matrimony of
          </p>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.55 }}
            className="my-8 space-y-2"
          >
            <h2 className="font-editorial text-4xl font-medium italic tracking-tight text-[#1C1917] sm:text-6xl">
              {profile.brideFullName}
            </h2>
            <p className="font-editorial text-2xl italic text-[#B58D3D]">&amp;</p>
            <h2 className="font-editorial text-4xl font-medium italic tracking-tight text-[#1C1917] sm:text-6xl">
              {profile.groomFullName}
            </h2>
          </motion.div>

          <div className="mx-auto flex max-w-xl flex-wrap items-center justify-center gap-x-4 gap-y-2 border-t border-[#E6DFD1] pt-4 text-xs font-medium tracking-[0.16em] uppercase text-[#57534E] tabular-nums">
            <span>{profile.weddingDateDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>{profile.ceremonyVenue}</span>
          </div>

          <WeddingCountdown
            weddingDateDisplay={profile.weddingDateDisplay}
            ceremonyTime={profile.ceremonyTime}
            onRevealCelebrate={onCountdownReveal}
          />
        </div>
      </section>

      {/* Chapter 3: Meet the Couple — Asymmetric Arched Editorial Gallery */}
      <section
        id="couple"
        data-chapter-index="2"
        className="bg-[#F5EFE4] px-4 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#8F6B24]">
              <span>03</span>
              <span aria-hidden="true">·</span>
              <span>Meet the Couple</span>
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1C1917] sm:text-5xl">
              Two Lives Anchored in Grace
            </h2>
            <FloralHairlineDivider className="my-4" />
          </div>

          <div className="grid grid-cols-1 items-start gap-10 md:grid-cols-2 md:gap-12">
            {/* Bride Arched Frame */}
            <motion.article
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55 }}
              className="flex flex-col items-center text-center"
            >
              <div className="gold-shimmer-card w-full max-w-sm overflow-hidden rounded-t-[999px] rounded-b-lg border border-[#D8C9AA] bg-[#FFFFFF] p-2.5 shadow-[0_20px_50px_-25px_rgba(28,25,23,0.16)]">
                <div className="overflow-hidden rounded-t-[999px] rounded-b-md">
                  <LuxuryImage
                    src={WEDDING_ASSETS.bridePortrait}
                    alt={profile.brideFullName}
                    aspectClass="aspect-[3/4] w-full"
                    fallbackTitle={profile.brideFullName}
                    onInspect={() =>
                      setLightboxPhoto({
                        src: WEDDING_ASSETS.bridePortrait,
                        title: profile.brideFullName,
                        caption: `The Bride · Daughter of ${profile.brideParents}`,
                      })
                    }
                  />
                </div>
              </div>

              <div className="mt-6 max-w-sm">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6B24]">
                  The Bride · {WEDDING_COUPLE.bride.hometown}
                </p>
                <h3 className="mt-1.5 font-editorial text-3xl font-medium text-[#1C1917]">
                  {profile.brideFullName}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#57534E]">
                  Daughter of {profile.brideParents}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {WEDDING_COUPLE.bride.bio}
                </p>
              </div>
            </motion.article>

            {/* Groom Arched Frame */}
            <motion.article
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, delay: 0.1 }}
              className="flex flex-col items-center text-center md:mt-14"
            >
              <div className="gold-shimmer-card w-full max-w-sm overflow-hidden rounded-t-[999px] rounded-b-lg border border-[#D8C9AA] bg-[#FFFFFF] p-2.5 shadow-[0_20px_50px_-25px_rgba(28,25,23,0.16)]">
                <div className="overflow-hidden rounded-t-[999px] rounded-b-md">
                  <LuxuryImage
                    src={WEDDING_ASSETS.groomPortrait}
                    alt={profile.groomFullName}
                    aspectClass="aspect-[3/4] w-full"
                    fallbackTitle={profile.groomFullName}
                    onInspect={() =>
                      setLightboxPhoto({
                        src: WEDDING_ASSETS.groomPortrait,
                        title: profile.groomFullName,
                        caption: `The Groom · Son of ${profile.groomParents}`,
                      })
                    }
                  />
                </div>
              </div>

              <div className="mt-6 max-w-sm">
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#8F6B24]">
                  The Groom · {WEDDING_COUPLE.groom.hometown}
                </p>
                <h3 className="mt-1.5 font-editorial text-3xl font-medium text-[#1C1917]">
                  {profile.groomFullName}
                </h3>
                <p className="mt-1 text-xs font-medium text-[#57534E]">
                  Son of {profile.groomParents}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#57534E]">
                  {WEDDING_COUPLE.groom.bio}
                </p>
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      {/* Chapter 4: Our Love Story — Sticky Portrait & Scroll-Linked Golden Thread */}
      <section
        id="story"
        data-chapter-index="3"
        className="border-t border-[#E6DFD1] bg-[#FBF9F5] px-4 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:sticky lg:top-20 lg:col-span-5">
            <div className="flex items-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#8F6B24]">
              <span>04</span>
              <span aria-hidden="true">·</span>
              <span>Our Love Story</span>
            </div>
            <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1C1917] sm:text-4xl">
              Led by Grace, Bound by Covenant
            </h2>

            <div className="mt-5 overflow-hidden rounded-lg border border-[#DFD5C3] bg-[#FFFFFF] p-2 shadow-[0_18px_45px_-22px_rgba(28,25,23,0.14)]">
              <LuxuryImage
                src={WEDDING_ASSETS.coupleEngagement}
                alt="Couple holding hands on sunlit cathedral steps"
                aspectClass="aspect-[4/3] w-full rounded-sm"
                fallbackTitle="Engagement Portrait"
                onInspect={() =>
                  setLightboxPhoto({
                    src: WEDDING_ASSETS.coupleEngagement,
                    title: `${profile.brideFullName.split(' ')[0]} & ${profile.groomFullName.split(' ')[0]}`,
                    caption: 'Engagement portrait on the sunlit cathedral stone steps.',
                  })
                }
              />
            </div>

            <div className="mt-6 text-center">
              <InterlockingRingsEmblem animateJoin />
              <p className="font-editorial text-xl italic text-[#1C1917]">
                “{WEDDING_COUPLE.scriptureStory.text}”
              </p>
              <p className="mt-1 text-xs tracking-[0.16em] uppercase text-[#78716C]">
                {WEDDING_COUPLE.scriptureStory.reference}
              </p>
            </div>
          </div>

          <div ref={storyListRef} className="space-y-6 lg:col-span-7">
            <p className="text-sm leading-relaxed text-[#57534E] sm:text-base">
              Every season of our story has been shaped by parish fellowship, quiet prayer, and unhurried joy. Select any chapter below to read the full reflection.
            </p>

            <div className="relative pl-6 sm:pl-8">
              {/* Scroll-driven golden vertical thread */}
              <div
                aria-hidden="true"
                className="absolute inset-y-2 left-1.5 w-px bg-[#E6DFD1]"
              />
              <motion.div
                aria-hidden="true"
                style={{ scaleY: threadScaleY, transformOrigin: '50% 0%' }}
                className="absolute inset-y-2 left-1.5 w-[2px] -translate-x-[0.5px] bg-[#B58D3D]"
              />

              <div className="divide-y divide-[#E6DFD1] border-y border-[#E6DFD1]">
                {STORY_MILESTONES.map((item, idx) => (
                  <motion.button
                    key={item.title}
                    type="button"
                    onClick={() => setSelectedMilestone(item)}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    className="group relative flex w-full cursor-pointer items-start justify-between gap-4 py-6 text-left transition-colors hover:bg-[#FFFFFF]/70 focus-visible:outline-2 focus-visible:outline-[#B58D3D]"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute top-7 -left-[23px] h-2.5 w-2.5 rounded-full border border-[#B58D3D] bg-[#FBF9F5] transition-colors group-hover:bg-[#B58D3D] sm:-left-[31px]"
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#8F6B24] tabular-nums">
                        <span className="font-semibold">0{idx + 1}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.year}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#78716C]">{item.location}</span>
                      </div>
                      <h3 className="mt-1.5 font-editorial text-2xl font-medium text-[#1C1917] group-hover:text-[#8F6B24]">
                        {item.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                        {item.summary}
                      </p>
                    </div>
                    <span className="mt-2 inline-flex shrink-0 items-center gap-1.5 text-xs font-medium text-[#8F6B24]">
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Read</span>
                    </span>
                  </motion.button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Milestone Memory Modal */}
        <Modal
          open={Boolean(selectedMilestone)}
          onCancel={() => setSelectedMilestone(null)}
          footer={
            <Button type="primary" onClick={() => setSelectedMilestone(null)}>
              Close Memory
            </Button>
          }
          title={
            selectedMilestone ? (
              <span className="font-editorial text-2xl font-medium text-[#1C1917]">
                {selectedMilestone.title}
              </span>
            ) : null
          }
          centered
        >
          {selectedMilestone && (
            <div className="space-y-3 py-2">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#8F6B24]">
                {selectedMilestone.year} · {selectedMilestone.location}
              </p>
              <p className="text-sm leading-relaxed text-[#44403C]">
                {selectedMilestone.summary}
              </p>
              <p className="border-t border-[#E6DFD1] pt-3 text-sm leading-relaxed text-[#57534E]">
                {selectedMilestone.detail}
              </p>
            </div>
          )}
        </Modal>

        {/* Portrait Lightbox Modal */}
        <Modal
          open={Boolean(lightboxPhoto)}
          onCancel={() => setLightboxPhoto(null)}
          footer={null}
          width={680}
          title={
            lightboxPhoto ? (
              <span className="font-editorial text-2xl font-medium text-[#1C1917]">
                {lightboxPhoto.title}
              </span>
            ) : null
          }
          centered
        >
          {lightboxPhoto && (
            <div className="space-y-3 pt-2">
              <div className="overflow-hidden rounded-lg border border-[#E6DFD1] bg-[#F4EFE6]">
                <img
                  src={lightboxPhoto.src}
                  alt={lightboxPhoto.title}
                  referrerPolicy="no-referrer"
                  className="max-h-[70vh] w-full object-contain"
                />
              </div>
              <p className="text-center font-editorial text-base italic text-[#57534E]">
                {lightboxPhoto.caption}
              </p>
            </div>
          )}
        </Modal>
      </section>
    </>
  );
}
