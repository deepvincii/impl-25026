"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { X } from "lucide-react";
import { HalftoneField } from "./HalftoneField";

const EASE = [0.2, 0, 0, 1] as const;
const KEY = "setu-ai-banner";
const GLOW = "0 0 8px rgba(87,199,133,.85), 0 0 22px rgba(87,199,133,.45)";

/** Plain-language symptoms the semantic search maps well (checked against the engine). */
const EXAMPLES = [
    "burning after meals",
    "headache on one side",
    "trouble sleeping at night",
    "cough with mucus",
    "pain in my knees when walking",
];

/** solid neon lettering */
const NEON = { color: "#c4ffd9", textShadow: `0 0 1px #e6fff0, ${GLOW}` } as const;
/** an unlit-centre neon tube: outline only, glowing */
const TUBE = {
    color: "transparent",
    WebkitTextStroke: "1.25px #c4ffd9",
    filter: "drop-shadow(0 0 4px rgba(87,199,133,.9)) drop-shadow(0 0 14px rgba(87,199,133,.5))",
} as const;

/** a tube catching: on, stutter, on */
const flicker = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: [0, 1, 0.3, 1, 0.6, 1] },
    transition: { duration: 0.7, delay, times: [0, 0.1, 0.2, 0.32, 0.42, 1] },
});

/**
 * A prompt that types plain-language symptoms by itself, like someone using
 * the search. Hover holds the current one; click runs it in the real search.
 */
function Prompt({ onTry }: { onTry: (q: string) => void }) {
    const reduce = useReducedMotion();
    const [i, setI] = useState(0);
    const [n, setN] = useState(0);
    const [erasing, setErasing] = useState(false);
    const [held, setHeld] = useState(false);
    const text = EXAMPLES[i];
    const shown = reduce || held ? text : text.slice(0, n);

    useEffect(() => {
        if (reduce) {
            if (held) return;
            const t = setTimeout(() => setI((i + 1) % EXAMPLES.length), 3200);
            return () => clearTimeout(t);
        }
        if (held) return;
        let t: ReturnType<typeof setTimeout>;
        if (!erasing && n < text.length) t = setTimeout(() => setN(n + 1), 40 + Math.random() * 50);
        else if (!erasing) t = setTimeout(() => setErasing(true), 2000);
        else if (n > 0) t = setTimeout(() => setN(n - 1), 18);
        else
            t = setTimeout(() => {
                setErasing(false);
                setI((i + 1) % EXAMPLES.length);
            }, 300);
        return () => clearTimeout(t);
    }, [reduce, held, erasing, n, text.length, i]);

    return (
        <motion.button
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 1.1 }}
            onPointerEnter={() => {
                setHeld(true);
                setN(text.length);
            }}
            onPointerLeave={() => setHeld(false)}
            onFocus={() => {
                setHeld(true);
                setN(text.length);
            }}
            onBlur={() => setHeld(false)}
            onClick={() => onTry(text)}
            aria-label={`Try “${text}”`}
            className="group code absolute top-4 left-5 flex max-w-[calc(100%-64px)] items-center gap-2 rounded text-left text-[13px] outline-none"
        >
            <span className="text-ok/60 transition-colors group-hover:text-ok">›</span>
            <span className="truncate text-[#c4ffd9]/80 transition-colors group-hover:text-[#c4ffd9]">{shown}</span>
            <motion.span
                aria-hidden
                className="-ml-1.5 h-[15px] w-[7px] shrink-0 bg-ok/80"
                animate={{ opacity: [1, 1, 0, 0] }}
                transition={{ duration: 1, times: [0, 0.5, 0.5, 1], repeat: Infinity }}
            />
            <span className="caps ml-1 shrink-0 text-ok/55 transition-colors group-hover:text-ok group-focus-visible:text-ok">
                try ⏎
            </span>
        </motion.button>
    );
}

/**
 * Bottom-left card: a green halftone field, one neon line, and a prompt that
 * demonstrates searching by meaning. The field stays awake and pans with the pointer.
 */
export default function AiBanner({ onTry }: { onTry: (q: string) => void }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (localStorage.getItem(KEY) === "dismissed") return;
        const t = setTimeout(() => setOpen(true), 900);
        return () => clearTimeout(t);
    }, []);

    const dismiss = () => {
        setOpen(false);
        localStorage.setItem(KEY, "dismissed");
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    role="note"
                    aria-label="Fast local AI"
                    initial={{ clipPath: "inset(100% 100% 0% 0% round 10px)", y: 10 }}
                    animate={{ clipPath: "inset(0% 0% 0% 0% round 10px)", y: 0 }}
                    exit={{ clipPath: "inset(100% 0% 0% 0% round 10px)", transition: { duration: 0.22, ease: EASE } }}
                    transition={{ duration: 0.6, ease: EASE }}
                    className="relative m-3 h-[208px] overflow-hidden rounded-[10px] border border-ok/20 bg-[#06120b]"
                >
                    <div className="pointer-events-none absolute inset-0">
                        {/* always in its awake state; the pattern still pans with the pointer */}
                        <HalftoneField active />
                        {/* ground-coloured, so it only reads where there are dots: keeps the lettering clean */}
                        <div className="absolute inset-0 bg-[linear-gradient(20deg,rgba(6,18,11,.92)_0%,rgba(6,18,11,.6)_32%,rgba(6,18,11,0)_58%)]" />
                        <div className="absolute inset-x-0 top-0 h-14 bg-[linear-gradient(180deg,rgba(6,18,11,.85),rgba(6,18,11,0))]" />
                    </div>

                    <Prompt onTry={onTry} />

                    <button
                        onClick={dismiss}
                        aria-label="Dismiss"
                        className="absolute top-2.5 right-2.5 rounded p-1 text-ok/40 transition-colors hover:text-ok"
                    >
                        <X className="size-3.5" />
                    </button>

                    <div
                        aria-hidden
                        className="absolute bottom-5 left-5 flex gap-[0.22em] text-[38px] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap"
                    >
                        <motion.span {...flicker(0.4)} style={NEON}>
                            Fast local
                        </motion.span>
                        <motion.span {...flicker(0.75)} style={TUBE}>
                            AI.
                        </motion.span>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
