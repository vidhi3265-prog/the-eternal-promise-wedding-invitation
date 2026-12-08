
import { useEffect, useState } from "react";
import { motion } from "motion/react";

import heavenlyImage from "../assets/images/heavenly-jesus-invitation.webp";

interface HeavenlyIntroProps {
    onComplete: () => void;
}

export function HeavenlyIntro({ onComplete }: HeavenlyIntroProps) {
    const [leaving, setLeaving] = useState(false);

    useEffect(() => {
        // Show Jesus for 3 seconds
        const leaveTimer = window.setTimeout(() => {
            setLeaving(true);
        }, 3000);

        // Finish the fade transition after 1 second
        const completeTimer = window.setTimeout(() => {
            onComplete();
        }, 4000);

        return () => {
            window.clearTimeout(leaveTimer);
            window.clearTimeout(completeTimer);
        };
    }, [onComplete]);

    return (
        <motion.div
            className="fixed inset-0 z-[100] flex min-h-[100dvh] items-center justify-center overflow-hidden bg-[#100d18]"
            initial={{ opacity: 0 }}
            animate={{ opacity: leaving ? 0 : 1 }}
            transition={{ duration: 0.9, ease: "easeInOut" }}
        >
            <motion.img
                src={heavenlyImage}
                alt="Jesus presenting a heavenly wedding invitation"
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ scale: 1.04 }}
                animate={{ scale: 1.12 }}
                transition={{ duration: 4, ease: "linear" }}
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/20" />

            <motion.div
                className="relative z-10 mx-5 mt-auto mb-16 w-full max-w-2xl px-2 text-center text-white sm:mb-20"
                initial={{ opacity: 0, y: 25 }}
                animate={{ opacity: leaving ? 0 : 1, y: leaving ? -10 : 0 }}
                transition={{ duration: 0.8 }}
            >
                <p className="mb-4 text-[10px] uppercase tracking-[0.35em] text-amber-200 sm:text-sm sm:tracking-[0.4em]">
                    A blessing from above
                </p>

                <h1 className="font-serif text-3xl leading-tight sm:text-5xl md:text-6xl">
                    Every Love Story
                    <br />
                    Is a Gift from God
                </h1>

                <p className="mx-auto mt-5 max-w-lg text-xs leading-relaxed text-white/90 sm:text-base">
                    With God's grace and blessings, you are invited
                    to witness a beautiful beginning.
                </p>

                <p className="mt-6 text-[9px] tracking-[0.25em] text-white/75 sm:text-xs sm:tracking-widest">
                    WITH LOVE AND GOD'S BLESSINGS
                </p>
            </motion.div>
        </motion.div>
    );
}
