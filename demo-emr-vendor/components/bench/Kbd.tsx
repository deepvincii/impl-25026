"use client";

import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

/** Keycap (the metal `key`). Changing `pulse` presses it once (90ms). */
export function Kbd({ children, pulse, className }: { children: React.ReactNode; pulse?: number; className?: string }) {
    return (
        <motion.kbd
            key={pulse}
            initial={pulse ? { y: 1 } : false}
            animate={{ y: 0 }}
            transition={{ duration: 0.09 }}
            className={cn("key font-sans", className)}
        >
            {children}
        </motion.kbd>
    );
}

/** Odometer: each changed digit rolls, unchanged digits stay put. */
export function RollNumber({ value, className }: { value: number; className?: string }) {
    const digits = String(value).split("");
    return (
        <span className={cn("inline-flex overflow-hidden", className)} aria-label={String(value)}>
            {digits.map((d, i) => (
                <span key={digits.length - i} className="relative inline-block">
                    <AnimatePresence initial={false} mode="popLayout">
                        <motion.span
                            key={d}
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "-100%" }}
                            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                            className="inline-block"
                        >
                            {d}
                        </motion.span>
                    </AnimatePresence>
                </span>
            ))}
        </span>
    );
}
