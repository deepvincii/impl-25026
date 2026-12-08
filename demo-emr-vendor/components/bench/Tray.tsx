"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ChevronUp, Copy, X } from "lucide-react";
import Bridge from "./Bridge";
import { Kbd, RollNumber } from "./Kbd";
import { cls } from "@/components/metal/ui";
import type { TrayItem } from "@/lib/bench";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0, 0, 1] as const;

export interface Flight {
    id: string;
    from: DOMRect;
}

function Chip({ item, className }: { item: TrayItem; className?: string }) {
    return (
        <span className={cn(cls.chip, "gap-1.5 font-mono whitespace-nowrap", className)}>
            <span className="text-ink">{item.namaste.code}</span>
            <Bridge state={item.state} w={14} h={8} />
            <span className="text-ink">{item.icd.code}</span>
        </span>
    );
}

/** The copied pair collapses into a chip and travels from the stage into the tray. */
function FlyingChip({ item, from, to, onDone }: { item: TrayItem; from: DOMRect; to: DOMRect; onDone: () => void }) {
    const fx = from.left + from.width / 2 - to.width / 2;
    const fy = from.top + from.height / 2 - to.height / 2;
    return createPortal(
        <motion.div
            className="pointer-events-none fixed top-0 left-0 z-50"
            initial={{ x: fx, y: fy, opacity: 0, scale: 1.15 }}
            animate={{ x: [fx, fx, to.left], y: [fy, fy, to.top], opacity: [0, 1, 1], scale: [1.15, 1, 1] }}
            transition={{ duration: 0.32, times: [0, 0.25, 1], ease: EASE }}
            onAnimationComplete={onDone}
        >
            <Chip item={item} className="tile" />
        </motion.div>,
        document.body
    );
}

export default function Tray({
    items,
    flight,
    onLanded,
    onCopyAll,
    onClear,
    onRemove,
    enterPulse,
}: {
    items: TrayItem[];
    flight: Flight | null;
    enterPulse: number;
    onLanded: () => void;
    onCopyAll: () => void;
    onClear: () => void;
    onRemove: (id: string) => void;
}) {
    const [open, setOpen] = useState(false);
    const landingRef = useRef<HTMLSpanElement | null>(null);
    const [to, setTo] = useState<DOMRect | null>(null);
    const flying = flight ? items.find((i) => i.id === flight.id) : undefined;

    useLayoutEffect(() => {
        if (flight && landingRef.current) setTo(landingRef.current.getBoundingClientRect());
        else setTo(null);
    }, [flight]);

    // the count rolls when the chip lands, not when it departs
    const count = items.length - (flight ? 1 : 0);

    return (
        <motion.div
            animate={{ height: open ? 262 : 58 }}
            transition={{ duration: 0.22, ease: EASE }}
            className="flex shrink-0 flex-col overflow-hidden"
        >
            <div className="groove flex-none" />
            <div className="flex h-14 shrink-0 items-center gap-3 px-6 @wide:px-8">
                <button
                    onClick={() => setOpen((v) => !v)}
                    className="flex items-center gap-2 text-[13px] font-medium text-ink-2 transition-colors hover:text-ink"
                    aria-expanded={open}
                >
                    Tray
                    <span className={cls.count}>
                        <RollNumber value={count} />
                    </span>
                    <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="text-ink-3">
                        <ChevronUp size={14} strokeWidth={1.7} />
                    </motion.span>
                </button>

                <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden [mask-image:linear-gradient(to_right,#000_85%,transparent)]">
                    {items.length === 0 && <span className="text-[13px] text-ink-3">Copied pairs collect here for this session</span>}
                    <AnimatePresence initial={false}>
                        {items.slice(0, 12).map((it) => (
                            <motion.span
                                key={it.id}
                                layout
                                ref={flight?.id === it.id ? landingRef : undefined}
                                initial={{ opacity: 0, width: 0 }}
                                animate={{ opacity: flight?.id === it.id ? 0 : 1, width: "auto" }}
                                exit={{ opacity: 0, width: 0 }}
                                transition={{ duration: 0.16, ease: EASE }}
                                className="flex shrink-0"
                            >
                                <Chip item={it} />
                            </motion.span>
                        ))}
                    </AnimatePresence>
                </div>

                {items.length > 0 && (
                    <div className="flex shrink-0 items-center gap-1.5">
                        <button onClick={onCopyAll} className={cls.lineSm}>
                            <Copy size={14} strokeWidth={1.7} aria-hidden />
                            Copy all
                        </button>
                        <button onClick={onClear} className={cls.icon} aria-label="Clear tray" title="Clear tray">
                            <X size={15} strokeWidth={1.7} />
                        </button>
                    </div>
                )}

                <div className="ml-2 hidden shrink-0 items-center gap-4 text-[12.5px] text-ink-3 @wide:flex">
                    <span className="flex items-center gap-1.5">
                        <Kbd>↑</Kbd>
                        <Kbd>↓</Kbd> move
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Kbd pulse={enterPulse}>⏎</Kbd> copy
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Kbd>⌘</Kbd>
                        <Kbd>P</Kbd> pick
                    </span>
                    <span className="flex items-center gap-1.5">
                        <Kbd>Esc</Kbd> clear
                    </span>
                </div>
            </div>

            {/* expanded list */}
            <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto px-6 pb-4 @wide:px-8">
                <ul className={`${cls.frame} p-1.5`}>
                    {items.length === 0 && <li className="px-3 py-3 text-[13px] text-ink-3">Nothing copied yet.</li>}
                    {items.map((it) => (
                        <li key={it.id} className={`${cls.row} grid grid-cols-[minmax(0,1fr)_24px_minmax(0,1fr)_auto] text-[13.5px]`}>
                            <span className="truncate">
                                <span className="font-mono text-ink">{it.namaste.code}</span>
                                <span className="ml-2 text-ink-2">{it.namaste.display}</span>
                            </span>
                            <Bridge state={it.state} w={24} h={10} />
                            <span className="truncate">
                                <span className="font-mono text-ink">{it.icd.code}</span>
                                <span className="ml-2 text-ink-2">{it.icd.display}</span>
                            </span>
                            <button
                                onClick={() => onRemove(it.id)}
                                className={`${cls.icon} opacity-0 group-hover:opacity-100 focus-visible:opacity-100`}
                                aria-label="Remove"
                            >
                                <X size={15} strokeWidth={1.7} />
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            {flight && flying && to && <FlyingChip item={flying} from={flight.from} to={to} onDone={onLanded} />}
        </motion.div>
    );
}
