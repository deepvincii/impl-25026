"use client";

import { AnimatePresence, motion } from "motion/react";
import { XCircle } from "lucide-react";
import Bridge from "./Bridge";
import { cls } from "@/components/metal/ui";
import type { Candidate, Resolution } from "@/lib/bench";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0, 0, 1] as const;

export interface Section {
    id: string;
    title: string;
    meta?: React.ReactNode;
    rows: Candidate[];
    stale?: boolean;
    error?: { text: string; actions?: { label: string; onClick: () => void }[] };
    empty?: React.ReactNode;
    footer?: React.ReactNode;
}

function Highlight({ text, query }: { text: string; query: string }) {
    const q = query.trim().toLowerCase();
    const i = q ? text.toLowerCase().indexOf(q) : -1;
    if (i < 0) return <>{text}</>;
    return (
        <>
            {text.slice(0, i)}
            <span className="text-ink">{text.slice(i, i + q.length)}</span>
            {text.slice(i + q.length)}
        </>
    );
}

/** Five segments; never coloured, never called confidence. */
export function Meter({ value }: { value: number }) {
    const on = Math.max(1, Math.min(5, Math.ceil(value * 5)));
    return (
        <span className="flex items-center gap-[2px]" title={`similarity ${value.toFixed(2)}`}>
            {Array.from({ length: 5 }, (_, i) => (
                <span key={i} className={cn("h-2 w-[3px] rounded-[1px]", i < on ? "bg-ink-2" : "bg-[var(--mark-faint)]")} />
            ))}
        </span>
    );
}

const TAG = { namaste: "NAM", icd11: "ICD", icd10: "I10" } as const;
const ROW = "relative grid min-h-11 cursor-default grid-cols-[minmax(0,auto)_minmax(0,1fr)_auto] items-center gap-3 rounded-[11px] py-2 pr-1.5 pl-3 transition-colors";

function Row({
    c,
    active,
    query,
    resolution,
    onFocus,
    onChoose,
    expanded,
    index,
}: {
    c: Candidate;
    active: boolean;
    query: string;
    resolution?: Resolution | "loading";
    onFocus: () => void;
    onChoose: () => void;
    expanded?: React.ReactNode;
    index: number;
}) {
    const isPrompt = c.group === "try";
    const known = resolution && resolution !== "loading" ? resolution.state : null;
    return (
        <motion.li
            id={`row-${c.key}`}
            role="option"
            aria-selected={active}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.09, delay: Math.min(index, 8) * 0.012, ease: EASE }}
            className="relative"
        >
            <div onMouseMove={onFocus} onClick={onChoose} className={cn(ROW, !active && "hover:bg-tint/[0.04]")}>
                {/* the selected row is a raised tile that slides between rows */}
                {active && (
                    <motion.div
                        layoutId="row-selection"
                        className="tile absolute inset-0 rounded-[11px]"
                        transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
                    />
                )}
                {isPrompt ? (
                    <span className={cn("relative col-span-2 truncate text-[13.5px]", active ? "text-ink" : "text-ink-2")}>
                        {c.concept.display}
                    </span>
                ) : (
                    <>
                        <span className={cn("relative max-w-[150px] truncate font-mono text-[13px]", active ? "text-ink" : "text-soft")}>
                            {c.concept.code}
                        </span>
                        <span className={cn("relative truncate text-[13.5px]", active ? "text-ink-2" : "text-ink-3")}>
                            <Highlight text={c.concept.display} query={query} />
                        </span>
                    </>
                )}
                <span className="relative flex items-center gap-2.5">
                    {c.similarity != null && <Meter value={c.similarity} />}
                    {known && c.similarity == null && <Bridge state={known} w={20} h={10} />}
                    <span className={cls.chip}>{isPrompt ? "Try" : TAG[c.sys]}</span>
                </span>
            </div>
            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.16, ease: EASE }}
                        className="overflow-hidden"
                    >
                        <div className="px-3 pt-3 pb-5">{expanded}</div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.li>
    );
}

export default function CandidateList({
    sections,
    activeKey,
    query,
    resolutions,
    onFocus,
    onChoose,
    renderExpanded,
}: {
    sections: Section[];
    activeKey: string | null;
    query: string;
    resolutions: Record<string, Resolution | "loading">;
    onFocus: (key: string) => void;
    onChoose: (c: Candidate) => void;
    renderExpanded?: (c: Candidate) => React.ReactNode;
}) {
    let n = 0;
    return (
        <div role="listbox" className="flex flex-col gap-2">
            {sections.map((s) => (
                <section key={s.id}>
                    <div className="flex h-12 items-center justify-between gap-3 px-3">
                        <h2 className={cls.h2}>{s.title}</h2>
                        {s.meta != null && s.meta !== "" && <span className={cls.count}>{s.meta}</span>}
                    </div>
                    {s.error && (
                        <div className={cn(cls.frame, "mb-1 flex items-start gap-2.5 px-4 py-3 text-[13px] leading-5 text-error")}>
                            <XCircle size={15} strokeWidth={1.7} className="mt-0.5 flex-none" />
                            <div className="min-w-0 flex-1">
                                {s.error.text}
                                {s.error.actions?.map((a) => (
                                    <button
                                        key={a.label}
                                        onClick={a.onClick}
                                        className="ml-3 text-ink-2 underline decoration-tint/30 underline-offset-[3px] transition-colors hover:text-ink hover:decoration-tint/60"
                                    >
                                        {a.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                    {s.rows.length === 0 && !s.error && s.empty && <div className="px-3 py-2 text-[13px] leading-5 text-ink-3">{s.empty}</div>}
                    <ul className={cn("flex flex-col gap-1 transition-opacity duration-100", s.stale && "opacity-50")}>
                        {s.rows.map((c) => (
                            <Row
                                key={c.key}
                                c={c}
                                index={n++}
                                active={c.key === activeKey}
                                query={query}
                                resolution={resolutions[c.key]}
                                onFocus={() => onFocus(c.key)}
                                onChoose={() => onChoose(c)}
                                expanded={c.key === activeKey ? renderExpanded?.(c) : undefined}
                            />
                        ))}
                    </ul>
                    {s.footer && <p className="mt-4 max-w-[380px] px-3 text-[13px] leading-5 text-ink-3">{s.footer}</p>}
                </section>
            ))}
        </div>
    );
}
