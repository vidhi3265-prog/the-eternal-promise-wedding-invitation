import { useCallback, useEffect, useState } from 'react';
import { Button, Checkbox, Form, Input, Modal, Radio, Select } from 'antd';
import {
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { motion } from 'motion/react';
import { weddingAudio } from '../audio/weddingAudioEngine';
import {
  buildWeddingEvents,
  downloadEventCalendar,
  type EventDetail,
  WEDDING_ASSETS,
  WEDDING_COUPLE,
} from '../data/weddingData';
import type {
  PublicBlessing,
  RsvpRecord,
  WeddingEventKey,
  WeddingProfileConfig,
} from '../types/wedding';
import {
  ChristianCrossEmblem,
  FloralHairlineDivider,
  InterlockingRingsEmblem,
  LuxuryImage,
} from './WeddingMotifs';

interface EventsRsvpChaptersProps {
  profile: WeddingProfileConfig;
  guestName: string | null;
  onReplayCelebration: () => void;
  onOpenOrganizer: () => void;
}

interface RsvpFormValues {
  guestName: string;
  contact: string;
  attending: boolean;
  guestsCount: number;
  events: WeddingEventKey[];
  dietaryNotes?: string;
  message?: string;
}

interface LightboxPhoto {
  src: string;
  title: string;
  caption: string;
}

export function EventsRsvpChapters({
  profile,
  guestName,
  onReplayCelebration,
  onOpenOrganizer,
}: EventsRsvpChaptersProps) {
  const events = buildWeddingEvents(profile);
  const [directionsEvent, setDirectionsEvent] = useState<EventDetail | null>(null);
  const [lightboxPhoto, setLightboxPhoto] = useState<LightboxPhoto | null>(null);
  const [copiedAddress, setCopiedAddress] = useState(false);

  const [form] = Form.useForm<RsvpFormValues>();
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<RsvpRecord | null>(null);

  const [blessings, setBlessings] = useState<PublicBlessing[]>([]);
  const [loadingBlessings, setLoadingBlessings] = useState(true);

  const attendingWatch = Form.useWatch('attending', form);
  const isAttending = attendingWatch !== false;

  const coupleShort = `${profile.brideFullName.split(' ')[0] || 'Hannah'} & ${profile.groomFullName.split(' ')[0] || 'Daniel'}`;

  const fetchBlessings = useCallback(async () => {
    try {
      const res = await fetch('/api/blessings');
      if (res.ok) {
        const data = (await res.json()) as { blessings?: PublicBlessing[] };
        if (Array.isArray(data.blessings)) {
          setBlessings(data.blessings);
        }
      }
    } finally {
      setLoadingBlessings(false);
    }
  }, []);

  useEffect(() => {
    void fetchBlessings();
  }, [fetchBlessings]);

  const handleCopyAddress = async (ev: EventDetail) => {
    try {
      await navigator.clipboard.writeText(`${ev.venueName}, ${ev.address}`);
      setCopiedAddress(true);
      window.setTimeout(() => setCopiedAddress(false), 2000);
    } catch {
      setCopiedAddress(false);
    }
  };

  const handleFinish = async (values: RsvpFormValues) => {
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const response = await fetch('/api/rsvps', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: values.guestName,
          contact: values.contact,
          attending: values.attending,
          guestsCount: values.attending ? values.guestsCount : 0,
          events: values.attending ? values.events : [],
          dietaryNotes: values.dietaryNotes || '',
          message: values.message || '',
          inviteSlug: guestName || '',
        }),
      });

      const data = (await response.json()) as { rsvp?: RsvpRecord; error?: string };
      if (!response.ok || !data.rsvp) {
        setErrorMsg(data.error || 'Could not save your RSVP. Please try again.');
        return;
      }

      weddingAudio.playConfirmChime();
      setSubmittedRecord(data.rsvp);
      void fetchBlessings();
    } catch {
      setErrorMsg('Network error while saving your RSVP. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Chapter 5: Wedding Ceremony */}
      <section
        id="ceremony"
        data-chapter-index="4"
        className="bg-[#161310] px-4 py-20 text-[#FBF9F5] sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-8 overflow-hidden rounded-xl border border-[#3B3329] bg-[#1D1915] lg:grid-cols-12">
          <div className="relative min-h-[280px] lg:col-span-5">
            <LuxuryImage
              src={WEDDING_ASSETS.churchEntrance}
              alt={events.ceremony.venueName}
              aspectClass="h-full w-full"
              fallbackTitle={events.ceremony.venueName}
              onInspect={() =>
                setLightboxPhoto({
                  src: WEDDING_ASSETS.churchEntrance,
                  title: events.ceremony.venueName,
                  caption: `${events.ceremony.address} · ${events.ceremony.timeLabel}`,
                })
              }
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#161310]/80 via-[#161310]/20 to-transparent"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E7C982]">
                Sanctuary Service
              </p>
              <p className="mt-1 font-editorial text-2xl font-medium text-[#FFFFFF]">
                {events.ceremony.venueName}
              </p>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#E7C982]">
                  <span>05</span>
                  <span aria-hidden="true">·</span>
                  <span>Wedding Ceremony</span>
                </div>
                <ChristianCrossEmblem className="h-6 w-6 text-[#E7C982]" />
              </div>

              <h2 className="mt-2 font-editorial text-3xl font-medium text-[#FFFFFF] sm:text-4xl">
                {events.ceremony.title}
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 border-y border-[#342C24] py-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#B5A895]">
                    Date &amp; Time
                  </p>
                  <p className="mt-1 font-medium text-[#FBF9F5] tabular-nums">
                    {events.ceremony.dateLabel}
                  </p>
                  <p className="text-xs text-[#CFC5B6] tabular-nums">
                    {events.ceremony.timeLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#B5A895]">
                    Address &amp; Attire
                  </p>
                  <p className="mt-1 font-medium text-[#FBF9F5]">
                    {events.ceremony.address}
                  </p>
                  <p className="text-xs text-[#CFC5B6]">{events.ceremony.dressCode}</p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#B5A895]">
                  Order of Service
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#EFE8DA] tabular-nums">
                  {events.ceremony.highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#342C24] pt-5">
              <Button
                onClick={() => setDirectionsEvent(events.ceremony)}
                className="flex h-10 items-center gap-1.5 border-[#5A4D3E] bg-[#28221C] text-[#FBF9F5] hover:border-[#E7C982] hover:text-[#E7C982] whitespace-nowrap"
              >
                <MapPin className="h-4 w-4 text-[#E7C982]" />
                <span>Get Directions</span>
              </Button>
              <Button
                onClick={() => downloadEventCalendar(events.ceremony, coupleShort)}
                className="flex h-10 items-center gap-1.5 border-[#5A4D3E] bg-[#28221C] text-[#FBF9F5] hover:border-[#E7C982] hover:text-[#E7C982] whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4 text-[#E7C982]" />
                <span>Add to Calendar</span>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Chapter 6: Reception Celebration */}
      <section
        id="reception"
        data-chapter-index="5"
        className="border-b border-[#E6DFD1] bg-[#FBF9F5] px-4 py-20 sm:px-8 sm:py-24"
      >
        <div className="mx-auto grid max-w-5xl grid-cols-1 items-stretch gap-8 overflow-hidden rounded-xl border border-[#DFD5C3] bg-[#FFFFFF] shadow-[0_24px_64px_-24px_rgba(28,25,23,0.12)] lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5 }}
            className="order-2 flex flex-col justify-between p-6 sm:p-10 lg:order-1 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs font-medium tracking-[0.2em] uppercase text-[#8F6B24]">
                  <span>06</span>
                  <span aria-hidden="true">·</span>
                  <span>Reception Celebration</span>
                </div>
                <Utensils className="h-5 w-5 text-[#B58D3D]" aria-hidden="true" />
              </div>

              <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1C1917] sm:text-4xl">
                {events.reception.title}
              </h2>

              <div className="mt-5 grid grid-cols-1 gap-4 border-y border-[#E6DFD1] py-4 text-sm sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#78716C]">
                    Evening Schedule
                  </p>
                  <p className="mt-1 font-medium text-[#1C1917] tabular-nums">
                    {events.reception.dateLabel}
                  </p>
                  <p className="text-xs text-[#57534E] tabular-nums">
                    {events.reception.timeLabel}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#78716C]">
                    Venue &amp; Dress Code
                  </p>
                  <p className="mt-1 font-medium text-[#1C1917]">
                    {events.reception.address}
                  </p>
                  <p className="text-xs text-[#57534E]">{events.reception.dressCode}</p>
                </div>
              </div>

              <div className="mt-5">
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#78716C]">
                  Evening Programme
                </p>
                <ul className="mt-2 space-y-1.5 text-sm text-[#44403C] tabular-nums">
                  {events.reception.highlights.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-[#E6DFD1] pt-5">
              <Button
                onClick={() => setDirectionsEvent(events.reception)}
                className="flex h-10 items-center gap-1.5 border-[#DFD5C3] text-[#1C1917] hover:border-[#B58D3D] whitespace-nowrap"
              >
                <MapPin className="h-4 w-4 text-[#B58D3D]" />
                <span>Get Directions</span>
              </Button>
              <Button
                onClick={() => downloadEventCalendar(events.reception, coupleShort)}
                className="flex h-10 items-center gap-1.5 border-[#DFD5C3] text-[#1C1917] hover:border-[#B58D3D] whitespace-nowrap"
              >
                <CalendarPlus className="h-4 w-4 text-[#B58D3D]" />
                <span>Add to Calendar</span>
              </Button>
            </div>
          </motion.div>

          <div className="relative order-1 min-h-[280px] lg:order-2 lg:col-span-5">
            <LuxuryImage
              src={WEDDING_ASSETS.receptionBallroom}
              alt={events.reception.venueName}
              aspectClass="h-full w-full"
              fallbackTitle={events.reception.venueName}
              onInspect={() =>
                setLightboxPhoto({
                  src: WEDDING_ASSETS.receptionBallroom,
                  title: events.reception.venueName,
                  caption: `${events.reception.address} · ${events.reception.timeLabel}`,
                })
              }
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#1C1917]/65 via-transparent to-transparent"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 p-6 text-[#FBF9F5]">
              <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#E7C982]">
                Evening Banquet
              </p>
              <p className="mt-1 font-editorial text-2xl font-medium text-[#FFFFFF]">
                {events.reception.venueName}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 7: Personalized RSVP, Guest Blessing Wall & Final Blessing */}
      <section
        id="rsvp-blessing"
        data-chapter-index="6"
        className="bg-[#F5EFE4] px-4 pt-20 pb-24 sm:px-8"
      >
        <div className="mx-auto max-w-5xl space-y-12">
          {/* Embedded AntD RSVP Form */}
          <div className="rounded-xl border border-[#DFD5C3] bg-[#FFFFFF] p-6 shadow-[0_24px_64px_-24px_rgba(28,25,23,0.12)] sm:p-10">
            {!submittedRecord ? (
              <div>
                <div className="text-center">
                  <div className="flex items-center justify-center gap-2 text-xs font-medium tracking-[0.22em] uppercase text-[#8F6B24]">
                    <span>07</span>
                    <span aria-hidden="true">·</span>
                    <span>RSVP &amp; Blessings</span>
                  </div>
                  <h2 className="mt-2 font-editorial text-3xl font-medium text-[#1C1917] sm:text-5xl">
                    {guestName ? `Kindly Respond, ${guestName}` : 'Kindly Confirm Your Presence'}
                  </h2>
                  <p className="mt-2 text-sm text-[#57534E]">
                    Please reply by {profile.rsvpDeadline} so we may prepare your place at the sanctuary and banquet table.
                  </p>
                  <FloralHairlineDivider className="my-6" />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    className="mb-5 rounded-md border border-[#D9B8B8] bg-[#FDF6F6] px-4 py-3 text-sm text-[#7F1D1D]"
                  >
                    {errorMsg}
                  </div>
                )}

                <Form<RsvpFormValues>
                  form={form}
                  layout="vertical"
                  onFinish={handleFinish}
                  initialValues={{
                    guestName: guestName || '',
                    attending: true,
                    guestsCount: 2,
                    events: ['ceremony', 'reception'],
                  }}
                  requiredMark={false}
                >
                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <Form.Item
                      name="guestName"
                      label="Guest or Family Name"
                      rules={[
                        { required: true, message: 'Please enter your name or family name.' },
                        { min: 2, message: 'Name must be at least 2 characters.' },
                      ]}
                    >
                      <Input size="large" placeholder="e.g., Mr. & Mrs. Patel" />
                    </Form.Item>

                    <Form.Item
                      name="contact"
                      label="Mobile Number or Email"
                      rules={[
                        { required: true, message: 'Please provide a mobile number or email.' },
                        { min: 3, message: 'Please enter a valid contact.' },
                      ]}
                    >
                      <Input size="large" placeholder="e.g., +44 7700 900123 or name@email.com" />
                    </Form.Item>
                  </div>

                  <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                    <Form.Item
                      name="attending"
                      label="Will You Be Attending?"
                      rules={[{ required: true }]}
                    >
                      <Radio.Group className="flex flex-col gap-2 pt-1 sm:flex-row sm:gap-6">
                        <Radio value={true}>Joyfully Attending</Radio>
                        <Radio value={false}>Regretfully Unable</Radio>
                      </Radio.Group>
                    </Form.Item>

                    {isAttending && (
                      <Form.Item
                        name="guestsCount"
                        label="Total Guests in Your Party"
                        rules={[{ required: true, message: 'Please select party size.' }]}
                      >
                        <Select
                          size="large"
                          options={[
                            { value: 1, label: '1 Guest' },
                            { value: 2, label: '2 Guests' },
                            { value: 3, label: '3 Guests' },
                            { value: 4, label: '4 Guests' },
                            { value: 5, label: '5 Guests' },
                            { value: 6, label: '6 Guests' },
                          ]}
                        />
                      </Form.Item>
                    )}
                  </div>

                  {isAttending && (
                    <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                      <Form.Item
                        name="events"
                        label="Celebration Functions Attending"
                        rules={[
                          {
                            validator: async (_, val: WeddingEventKey[] | undefined) => {
                              if (!val || val.length === 0) {
                                throw new Error('Please choose at least one event.');
                              }
                            },
                          },
                        ]}
                      >
                        <Checkbox.Group
                          className="flex flex-col gap-2 pt-1"
                          options={[
                            { label: 'Church Ceremony', value: 'ceremony' },
                            { label: 'Evening Reception', value: 'reception' },
                          ]}
                        />
                      </Form.Item>

                      <Form.Item name="dietaryNotes" label="Dietary Preferences (Optional)">
                        <Input size="large" placeholder="e.g., Vegetarian, nut allergy, none" maxLength={300} />
                      </Form.Item>
                    </div>
                  )}

                  <Form.Item name="message" label="Blessing or Prayer for the Couple (Optional)">
                    <Input.TextArea
                      rows={3}
                      placeholder={`Share a blessing or warm note for ${coupleShort} (shared on the Guest Blessing Wall)...`}
                      maxLength={600}
                    />
                  </Form.Item>

                  <div className="mt-2 flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DFD1] pt-5">
                    <span className="text-xs text-[#78716C]">
                      Saved securely for {coupleShort} and the wedding organizers.
                    </span>
                    <Button
                      type="primary"
                      htmlType="submit"
                      size="large"
                      loading={submitting}
                      className="h-11 px-8 font-medium whitespace-nowrap"
                    >
                      Confirm RSVP
                    </Button>
                  </div>
                </Form>
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45 }}
                className="mx-auto max-w-xl py-4 text-center"
              >
                <CheckCircle2 className="mx-auto h-11 w-11 text-[#B58D3D]" />
                <h3 className="mt-4 font-editorial text-3xl font-medium text-[#1C1917] sm:text-4xl">
                  {submittedRecord.attending
                    ? 'Your Seat Is Warmly Reserved'
                    : 'Thank You for Letting Us Know'}
                </h3>
                <p className="mt-2 text-sm text-[#57534E]">
                  Recorded for <span className="font-medium text-[#1C1917]">{submittedRecord.guestName}</span>
                  {submittedRecord.attending ? (
                    <>
                      {' '}· <span className="tabular-nums">{submittedRecord.guestsCount}</span>{' '}
                      {submittedRecord.guestsCount === 1 ? 'guest' : 'guests'}
                    </>
                  ) : (
                    ' · We hold you warmly in our hearts and prayers.'
                  )}
                </p>

                {submittedRecord.attending && (
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {submittedRecord.events.includes('ceremony') && (
                      <Button
                        onClick={() => downloadEventCalendar(events.ceremony, coupleShort)}
                        className="flex h-10 items-center gap-1.5 border-[#DFD5C3]"
                      >
                        <CalendarPlus className="h-4 w-4 text-[#B58D3D]" />
                        <span>Save Ceremony (.ics)</span>
                      </Button>
                    )}
                    {submittedRecord.events.includes('reception') && (
                      <Button
                        onClick={() => downloadEventCalendar(events.reception, coupleShort)}
                        className="flex h-10 items-center gap-1.5 border-[#DFD5C3]"
                      >
                        <CalendarPlus className="h-4 w-4 text-[#B58D3D]" />
                        <span>Save Reception (.ics)</span>
                      </Button>
                    )}
                  </div>
                )}

                <div className="mt-8 border-t border-[#E6DFD1] pt-6">
                  <Button onClick={() => setSubmittedRecord(null)} className="h-10">
                    Submit Another Response
                  </Button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Public Guest Blessing & Prayer Wall */}
          <div className="rounded-xl border border-[#DFD5C3] bg-[#FFFFFF] p-6 sm:p-8">
            <div className="flex flex-col items-center justify-between gap-2 border-b border-[#E6DFD1] pb-4 sm:flex-row">
              <div>
                <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#8F6B24]">
                  Prayers &amp; Warm Wishes
                </p>
                <h3 className="mt-1 font-editorial text-2xl font-medium text-[#1C1917] sm:text-3xl">
                  Guest Blessing Wall
                </h3>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs text-[#78716C] tabular-nums">
                <Heart className="h-3.5 w-3.5 text-[#B58D3D]" />
                <span>{blessings.length} shared blessings</span>
              </span>
            </div>

            {loadingBlessings ? (
              <p className="py-8 text-center text-sm text-[#78716C]">Loading guest blessings...</p>
            ) : blessings.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#78716C]">
                Be the first guest to leave a prayer or warm wish for {coupleShort} using the RSVP form above.
              </p>
            ) : (
              <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
                {blessings.map((item, idx) => (
                  <motion.article
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.05, 0.25) }}
                    className="border-b border-[#EFE8DA] pb-4"
                  >
                    <p className="font-editorial text-lg italic leading-relaxed text-[#1C1917]">
                      “{item.message}”
                    </p>
                    <p className="mt-2 text-xs font-medium text-[#8F6B24]">
                      {item.guestName} ·{' '}
                      <span className="font-normal text-[#78716C] tabular-nums">
                        {new Date(item.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </span>
                    </p>
                  </motion.article>
                ))}
              </div>
            )}
          </div>

          {/* Closing Candlelit Sanctuary Blessing */}
          <div className="gold-shimmer-card relative overflow-hidden rounded-xl border border-[#3B3329] bg-[#161310] px-6 py-12 text-center text-[#FBF9F5] sm:px-12 sm:py-14">
            <div className="pointer-events-none absolute inset-3 rounded-lg border border-[#342C24]" />
            <div className="relative z-10 mx-auto max-w-2xl">
              <InterlockingRingsEmblem animateJoin />
              <blockquote className="mt-2 font-editorial text-2xl italic leading-relaxed text-[#FFFFFF] sm:text-3xl">
                “{WEDDING_COUPLE.scriptureFinale.text}”
              </blockquote>
              <p className="mt-2 text-xs font-medium tracking-[0.18em] uppercase text-[#E7C982]">
                {WEDDING_COUPLE.scriptureFinale.reference}
              </p>

              <p className="mt-5 text-sm leading-relaxed text-[#D6C7AE] sm:text-base">
                {guestName
                  ? `Thank you, ${guestName}, for sharing in our joy. We look forward to welcoming you beneath the cathedral arches.`
                  : 'Thank you for walking beside us in faith, love, and prayer. We look forward to celebrating together.'}
              </p>

              <p className="mt-5 font-editorial text-2xl italic text-[#E7C982]">
                {coupleShort}
              </p>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-3 border-t border-[#342C24] pt-6">
                <Button
                  onClick={onReplayCelebration}
                  className="flex h-10 items-center gap-2 border-[#5A4D3E] bg-[#28221C] px-5 text-[#FBF9F5] hover:border-[#E7C982] hover:text-[#E7C982] whitespace-nowrap"
                >
                  <Sparkles className="h-4 w-4 text-[#E7C982]" />
                  <span>Replay Golden Fireworks</span>
                </Button>

                <Button
                  onClick={onOpenOrganizer}
                  className="flex h-10 items-center gap-2 border-[#5A4D3E] bg-[#28221C] px-5 text-[#FBF9F5] hover:border-[#E7C982] hover:text-[#E7C982] whitespace-nowrap"
                >
                  <ShieldCheck className="h-4 w-4 text-[#E7C982]" />
                  <span>Organizer Portal</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Venue Directions Modal */}
      <Modal
        open={Boolean(directionsEvent)}
        onCancel={() => setDirectionsEvent(null)}
        footer={
          directionsEvent ? (
            <div className="flex items-center justify-end gap-2">
              <Button
                onClick={() => void handleCopyAddress(directionsEvent)}
                className="flex items-center gap-1.5"
              >
                {copiedAddress ? (
                  <Check className="h-3.5 w-3.5 text-[#8F6B24]" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedAddress ? 'Address Copied' : 'Copy Address'}</span>
              </Button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(directionsEvent.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-8 items-center rounded-md bg-[#1C1917] px-4 text-sm font-medium text-[#FBF9F5] transition-colors hover:bg-[#9E782F]"
              >
                Open in Google Maps
              </a>
            </div>
          ) : null
        }
        title={
          directionsEvent ? (
            <span className="font-editorial text-2xl font-medium text-[#1C1917]">
              {directionsEvent.venueName}
            </span>
          ) : null
        }
        centered
      >
        {directionsEvent && (
          <div className="space-y-3 py-2 text-sm text-[#44403C]">
            <p className="font-medium text-[#1C1917]">{directionsEvent.address}</p>
            <p className="text-[#57534E]">{directionsEvent.notes}</p>
          </div>
        )}
      </Modal>

      {/* Venue Photo Lightbox Modal */}
      <Modal
        open={Boolean(lightboxPhoto)}
        onCancel={() => setLightboxPhoto(null)}
        footer={null}
        width={720}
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
    </>
  );
}
