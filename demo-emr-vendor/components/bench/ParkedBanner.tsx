"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { HalftoneField, type Palette } from "./HalftoneField";

const EASE = [0.2, 0, 0, 1] as const;
/** how long the warning stays before it steps aside for the AI banner again */
const STAY_MS = 3800;

/* The AI banner's neon, in the error red: a warning, not a feature. */
const RED: Palette = ["#140708", "#8a2c2c", "#3d1214", "#ff8a8a"];
const GLOW = "0 0 8px rgba(255,110,110,.85), 0 0 22px rgba(255,110,110,.45)";
const NEON = { color: "#ffd9d9", textShadow: `0 0 1px #fff0f0, ${GLOW}` } as const;
const TUBE = {
    color: "transparent",
    WebkitTextStroke: "1.25px #ffd9d9",
    filter: "drop-shadow(0 0 4px rgba(255,110,110,.9)) drop-shadow(0 0 14px rgba(255,110,110,.5))",
} as const;
const flicker = (delay: number) => ({
    initial: { opacity: 0 },
    animate: { opacity: [0, 1, 0.3, 1, 0.6, 1] },
    transition: { duration: 0.7, delay, times: [0, 0.1, 0.2, 0.32, 0.42, 1] },
});

export interface Parked {
    label: string;
    /** bumps on every click, so a repeat click restarts the timer */
    n: number;
}

const Ctx = createContext<{ parked: Parked | null; park: (label: string) => void; close: () => void }>({
    parked: null,
    park: () => {},
    close: () => {},
});
export const ParkedContext = Ctx;
export const useParked = () => useContext(Ctx);

/** Owns the "parked" warning: one timer, Esc to close. Give the result to <ParkedContext.Provider>. */
export function useParkedState() {
    const [parked, setParked] = useState<Parked | null>(null);
    const park = useCallback((label: string) => setParked((p) => ({ label, n: (p?.n ?? 0) + 1 })), []);
    const close = useCallback(() => setParked(null), []);

    useEffect(() => {
        if (!parked) return;
        const t = setTimeout(close, STAY_MS);
        const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
        window.addEventListener("keydown", onKey);
        return () => {
            clearTimeout(t);
            window.removeEventListener("keydown", onKey);
        };
    }, [parked, close]);

    return { parked, park, close };
}

/** The AI banner's slot: while a warning is up, the red card takes its place. */
export function BannerSlot({ children }: { children: React.ReactNode }) {
    const { parked, close } = useParked();
    return (
        <AnimatePresence mode="wait" initial={false}>
            {parked ? <ParkedCard key="parked" parked={parked} onClose={close} /> : <div key="ai">{children}</div>}
        </AnimatePresence>
    );
}

/**
 * The red twin of the AI banner, shown in its place when a part of the app
 * outside this build is clicked. Same size, same entrance, leaves on its own.
 */
export function ParkedCard({ parked, onClose, className }: { parked: Parked; onClose: () => void; className?: string }) {
    const close = onClose;
    return (
        <motion.div
            role="status"
            initial={{ clipPath: "inset(100% 100% 0% 0% round 10px)", y: 10 }}
            animate={{ clipPath: "inset(0% 0% 0% 0% round 10px)", y: 0 }}
            exit={{ clipPath: "inset(100% 0% 0% 0% round 10px)", transition: { duration: 0.22, ease: EASE } }}
            transition={{ duration: 0.5, ease: EASE }}
            className={`relative m-3 h-[208px] overflow-hidden rounded-[10px] border border-[#ff8a8a]/20 bg-[#140708] font-[family-name:var(--font-geist-sans)] ${className ?? ""}`}
        >
            <span className="sr-only">{parked.label} is not part of this demo. Only the translator is open.</span>
            <div className="pointer-events-none absolute inset-0">
                <HalftoneField active palette={RED} />
                <div className="absolute inset-0 bg-[linear-gradient(20deg,rgba(20,7,8,.92)_0%,rgba(20,7,8,.6)_32%,rgba(20,7,8,0)_58%)]" />
                <div className="absolute inset-x-0 top-0 h-14 bg-[linear-gradient(180deg,rgba(20,7,8,.85),rgba(20,7,8,0))]" />
            </div>

            <motion.div
                key={parked.label}
                aria-hidden
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.14 }}
                className="code absolute top-4 left-5 flex items-center gap-2 text-[13px]"
            >
                <span className="text-[#ff8a8a]/60">›</span>
                <span className="text-[#ffd9d9]/80">{parked.label.toLowerCase()}</span>
                <span className="caps ml-1 text-[#ff8a8a]/70">parked</span>
            </motion.div>

            <button
                onClick={close}
                aria-label="Dismiss"
                className="absolute top-2.5 right-2.5 rounded p-1 text-[#ff8a8a]/40 transition-colors hover:text-[#ff8a8a]"
            >
                <X className="size-3.5" />
            </button>

            {/* a draining line: how long until it steps aside */}
            <motion.div
                key={`bar-${parked.n}`}
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-px origin-left bg-[#ff8a8a]/50"
                initial={{ scaleX: 1 }}
                animate={{ scaleX: 0 }}
                transition={{ duration: STAY_MS / 1000, ease: "linear" }}
            />

            <div
                aria-hidden
                className="absolute bottom-5 left-5 flex gap-[0.22em] text-[30px] leading-none font-semibold tracking-[-0.035em] whitespace-nowrap sm:text-[34px]"
            >
                <motion.span {...flicker(0.3)} style={NEON}>
                    Off the map,
                </motion.span>
                <motion.span {...flicker(0.6)} style={TUBE}>
                    for now.
                </motion.span>
            </div>
        </motion.div>
    );
}
