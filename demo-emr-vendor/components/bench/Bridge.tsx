"use client";

import { useId } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { MapState } from "@/lib/bench";

export type BridgeState = MapState | "pending" | "idle";

/* The glyphs keep their colour inside the mono-metal page: green = official, amber = needs a look. */
const COLOR: Record<BridgeState, string> = {
    equivalent: "var(--tone-ok)",
    broader: "var(--tone-warn)",
    suggested: "var(--tone-warn)",
    none: "var(--color-ink-3)",
    manual: "var(--color-ink-2)",
    pending: "var(--color-ink-3)",
    idle: "var(--mark-faint)",
};

export const BRIDGE_LABEL: Record<BridgeState, string> = {
    equivalent: "Equivalent",
    broader: "Broader · ICD term covers more",
    suggested: "Model suggestion · unreviewed",
    none: "No mapping on record",
    manual: "Manual pair",
    pending: "Translating",
    idle: "",
};

export const BRIDGE_TONE: Record<BridgeState, string> = {
    equivalent: "text-[var(--tone-ok)]",
    broader: "text-[var(--tone-warn)]",
    suggested: "text-[var(--tone-warn)]",
    none: "text-ink-3",
    manual: "text-ink-2",
    pending: "text-ink-3",
    idle: "text-ink-3",
};

const EASE = [0.2, 0, 0, 1] as const;
const IN_OUT = [0.65, 0, 0.35, 1] as const;

/** a lighter tint of the state colour, for the travelling pulse */
const tint = (c: string) => `color-mix(in oklab, ${c} 45%, white)`;

/**
 * One visual vocabulary for mapping quality, drawn the same at every size.
 * Geometry is authored left→right (source on the left); `dir="rtl"` mirrors it
 * so the line always grows out of the source code.
 *
 * `loop` keeps the glyph quietly alive after it is drawn, each in its own terms:
 *   equivalent / manual  a pulse travels source → target along the line
 *   broader              the arms slowly breathe open and closed
 *   suggested            dashes drift toward the ring, which breathes
 *   none                 the line pulls back and reaches again, nudging the stop
 */
export default function Bridge({
    state,
    w,
    h = Math.round(w / 10),
    dir = "ltr",
    animate = false,
    loop = false,
    delay = 0,
    className,
}: {
    state: BridgeState;
    w: number;
    h?: number;
    dir?: "ltr" | "rtl";
    animate?: boolean;
    loop?: boolean;
    delay?: number;
    className?: string;
}) {
    const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
    const reduce = useReducedMotion();
    const live = loop && !reduce;
    const big = w >= 80;
    const huge = w >= 140;
    const sw = huge ? 2.5 : big ? 2 : 1.5;
    const c = h / 2;
    const gap = huge ? 4 : big ? 3 : Math.max(1.5, h * 0.18);
    const color = COLOR[state];
    const draw = animate ? { duration: 0.4, delay, ease: IN_OUT } : { duration: 0 };
    const start = delay + (animate ? 0.6 : 0.2); // loops begin once the glyph is drawn

    // suggested: ring stays a ring at any height
    const rr = big ? Math.min(c - sw, huge ? 7 : 5.5) : c - sw;
    const dash = huge ? 6 : big ? 4 : 2;
    // none: where the line stops
    const stop = w * 0.6;
    const tickH = Math.min(h * 0.32, huge ? 10 : 6);

    // travelling pulse
    const seg = Math.max(8, w * 0.2);
    const len = w - 2 * sw;
    const pulse = (y: number, k: number) => (
        <motion.line
            key={k}
            x1={sw}
            y1={y}
            x2={w - sw}
            y2={y}
            stroke={tint(color)}
            strokeDasharray={`${seg} ${len + seg * 2}`}
            initial={{ strokeDashoffset: seg }}
            animate={{ strokeDashoffset: [seg, -len] }}
            transition={{ duration: 1.1, delay: start + k * 0.06, repeat: Infinity, repeatDelay: 1.6, ease: IN_OUT }}
        />
    );

    return (
        <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            fill="none"
            className={className}
            style={dir === "rtl" ? { transform: "scaleX(-1)" } : undefined}
            aria-hidden
        >
            <defs>
                <clipPath id={`reveal-${uid}`}>
                    <motion.rect
                        key={state}
                        x={-4}
                        y={-4}
                        height={h + 8}
                        initial={{ width: animate ? 0 : w + 8 }}
                        animate={{ width: w + 8 }}
                        transition={draw}
                    />
                </clipPath>
            </defs>

            <AnimatePresence initial={animate || live}>
                <motion.g
                    key={state}
                    initial={{ opacity: animate ? 0 : 1 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.14, ease: EASE }}
                    stroke={color}
                    strokeWidth={sw}
                    strokeLinecap="round"
                >
                    {state === "equivalent" && (
                        <g clipPath={`url(#reveal-${uid})`}>
                            <line x1={sw} y1={c - gap} x2={w - sw} y2={c - gap} />
                            <line x1={sw} y1={c + gap} x2={w - sw} y2={c + gap} />
                            {live && [pulse(c - gap, 0), pulse(c + gap, 1)]}
                        </g>
                    )}

                    {state === "broader" && (
                        <g clipPath={`url(#reveal-${uid})`}>
                            {[-1, 1].map((k) => {
                                const open = c + k * (c - sw);
                                const shut = c + k * (c - sw) * 0.5;
                                return (
                                    <motion.line
                                        key={k}
                                        x1={sw}
                                        y1={c}
                                        x2={w - sw}
                                        initial={{ y2: open }}
                                        animate={live ? { y2: [open, shut, open] } : { y2: open }}
                                        transition={
                                            live
                                                ? { duration: 3.2, delay: start, repeat: Infinity, ease: "easeInOut" }
                                                : { duration: 0 }
                                        }
                                    />
                                );
                            })}
                        </g>
                    )}

                    {state === "suggested" && (
                        <g clipPath={`url(#reveal-${uid})`}>
                            <motion.line
                                x1={sw}
                                y1={c}
                                x2={w - 2 * rr - sw - (big ? 6 : 1)}
                                y2={c}
                                strokeDasharray={`${dash} ${dash}`}
                                initial={{ strokeDashoffset: 0 }}
                                animate={live ? { strokeDashoffset: -dash * 2 } : { strokeDashoffset: 0 }}
                                transition={live ? { duration: 1, delay: start, repeat: Infinity, ease: "linear" } : { duration: 0 }}
                            />
                            <motion.circle
                                cx={w - rr - sw}
                                cy={c}
                                r={rr}
                                initial={{ opacity: 1 }}
                                animate={live ? { opacity: [1, 0.45, 1] } : { opacity: 1 }}
                                transition={live ? { duration: 2.4, delay: start, repeat: Infinity, ease: "easeInOut" } : { duration: 0 }}
                            />
                        </g>
                    )}

                    {state === "manual" && (
                        <g clipPath={`url(#reveal-${uid})`}>
                            <line x1={sw} y1={c} x2={w - sw} y2={c} />
                            {live && pulse(c, 0)}
                        </g>
                    )}

                    {state === "none" &&
                        (live ? (
                            <>
                                {/* drawn in by the clip, then keeps reaching for the stop */}
                                <g clipPath={`url(#reveal-${uid})`}>
                                    <motion.line
                                        x1={sw}
                                        y1={c}
                                        y2={c}
                                        initial={{ x2: stop }}
                                        animate={{ x2: [stop, stop * 0.55, stop, stop] }}
                                        transition={{
                                            duration: 2.2,
                                            delay: start,
                                            times: [0, 0.4, 0.75, 1],
                                            repeat: Infinity,
                                            repeatDelay: 0.8,
                                            ease: IN_OUT,
                                        }}
                                    />
                                </g>
                                <motion.line
                                    x1={stop}
                                    x2={stop}
                                    y1={c - tickH}
                                    y2={c + tickH}
                                    initial={{ opacity: animate ? 0 : 1, x: 0 }}
                                    animate={{ opacity: 1, x: [0, 0, big ? 2 : 1, 0] }}
                                    transition={{
                                        opacity: { duration: 0.12, delay: animate ? delay + 0.3 : 0 },
                                        x: {
                                            duration: 2.2,
                                            delay: start,
                                            times: [0, 0.74, 0.8, 0.92],
                                            repeat: Infinity,
                                            repeatDelay: 0.8,
                                        },
                                    }}
                                />
                            </>
                        ) : (
                            <>
                                {/* reaches 60% across, overshoots, recoils, drops its end tick */}
                                <motion.line
                                    x1={sw}
                                    y1={c}
                                    y2={c}
                                    initial={{ x2: animate ? sw : stop }}
                                    animate={{ x2: animate ? [sw, stop + (big ? 4 : 1), stop] : stop }}
                                    transition={animate ? { duration: 0.3, delay, times: [0, 0.7, 1], ease: EASE } : { duration: 0 }}
                                />
                                <motion.line
                                    x1={stop}
                                    x2={stop}
                                    y1={c - tickH}
                                    y2={c + tickH}
                                    initial={{ opacity: animate ? 0 : 1, y: animate ? -3 : 0 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.12, delay: animate ? delay + 0.26 : 0, ease: EASE }}
                                />
                            </>
                        ))}

                    {state === "pending" && (
                        <>
                            <line x1={0} y1={c} x2={w} y2={c} stroke="var(--mark-faint)" strokeWidth={1} />
                            <motion.line
                                x1={0}
                                y1={c}
                                x2={big ? 24 : 5}
                                y2={c}
                                strokeWidth={big ? 1.5 : 1}
                                initial={{ x: -(big ? 24 : 5) }}
                                animate={{ x: w }}
                                transition={{ duration: 0.7, repeat: Infinity, ease: "linear" }}
                            />
                        </>
                    )}

                    {state === "idle" && (
                        <motion.line
                            x1={0}
                            y1={c}
                            x2={w}
                            y2={c}
                            strokeWidth={1}
                            strokeDasharray="2 4"
                            initial={{ strokeDashoffset: 0 }}
                            animate={live ? { strokeDashoffset: -12 } : { strokeDashoffset: 0 }}
                            transition={live ? { duration: 2, repeat: Infinity, ease: "linear" } : { duration: 0 }}
                        />
                    )}
                </motion.g>
            </AnimatePresence>
        </svg>
    );
}
