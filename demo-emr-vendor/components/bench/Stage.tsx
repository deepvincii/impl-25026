"use client";

import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, ArrowLeftRight, Check, HelpCircle, Loader2, Pencil } from "lucide-react";
import Bridge, { BRIDGE_LABEL, BRIDGE_TONE, type BridgeState } from "./Bridge";
import { Kbd } from "./Kbd";
import { cls, Empty } from "@/components/metal/ui";
import type { Candidate, Concept, Resolution } from "@/lib/bench";
import { cn } from "@/lib/utils";

const EASE_UI = [0.23, 1, 0.32, 1] as const; // --ease-ui

/** Characters rise into place one by one: the target code "landing". */
function Rise({ text, delay = 0, animate }: { text: string; delay?: number; animate: boolean }) {
    if (!animate) return <>{text}</>;
    return (
        <span aria-label={text}>
            {text.split("").map((ch, i) => (
                <motion.span
                    key={i}
                    aria-hidden
                    className="inline-block whitespace-pre"
                    initial={{ y: 6, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.12, delay: delay + i * 0.015, ease: EASE_UI }}
                >
                    {ch}
                </motion.span>
            ))}
        </span>
    );
}

/* Status: icon + label, never colour alone; the icon takes the glyph's colour. */
const STATUS: Record<BridgeState, { Icon: typeof Check; spin?: boolean }> = {
    equivalent: { Icon: Check },
    broader: { Icon: AlertTriangle },
    suggested: { Icon: AlertTriangle },
    none: { Icon: HelpCircle },
    manual: { Icon: Pencil },
    pending: { Icon: Loader2, spin: true },
    idle: { Icon: HelpCircle },
};

function StatusLine({ state }: { state: BridgeState }) {
    const { Icon, spin } = STATUS[state];
    const tone = BRIDGE_TONE[state];
    const [main, extra] = BRIDGE_LABEL[state].split(" · ");
    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.p
                key={state}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15, ease: EASE_UI }}
                className="flex items-center gap-1.5 text-[13.5px] leading-5"
            >
                <Icon size={15} strokeWidth={1.7} className={cn("flex-none", tone, spin && "animate-spin")} aria-hidden />
                <span className="font-medium text-ink">{main}</span>
                {extra && <span className="text-ink-3">· {extra}</span>}
            </motion.p>
        </AnimatePresence>
    );
}

/** Plain-language headline: where this pair stands. */
function headline(state: BridgeState, namaste: Concept | null, icd: Concept | null, fromNamaste: boolean) {
    const n = namaste?.display;
    const i = icd?.display;
    switch (state) {
        case "pending":
            return fromNamaste ? `Looking up the ICD counterpart of ${n}` : `Looking up the NAMASTE counterpart of ${i}`;
        case "equivalent":
            return `${n} maps one-to-one to ${i}.`;
        case "broader":
            return `${n} falls under the wider ${i}.`;
        case "suggested":
            return fromNamaste ? `${i} is the closest match by meaning.` : `${n} is the closest match by meaning.`;
        case "none":
            return fromNamaste ? `No ICD code is on record for ${n}.` : `No NAMASTE code is on record for ${i}.`;
        case "manual":
            return `You paired ${n} with ${i}.`;
        default:
            return "";
    }
}

/** Code sizes from the type scale only: 28, 22, 16. */
const codeSize = (code: string) =>
    code.length <= 10 ? "text-[28px] leading-9" : code.length <= 14 ? "text-[22px] leading-7" : "text-[16px] leading-6";

function Side({
    side,
    concept,
    note,
    land,
    loading,
    compact,
    onPick,
}: {
    side: "namaste" | "icd";
    concept: Concept | null;
    note?: string;
    land: boolean;
    loading: boolean;
    compact?: boolean;
    onPick: () => void;
}) {
    const label = side === "namaste" ? "NAMASTE" : concept?.system?.includes("icd-10") ? "ICD-10" : "ICD-11";
    return (
        <div className="min-w-0">
            <span className={cls.label}>{label}</span>
            {concept ? (
                <div className="mt-2">
                    <div className={cn("font-mono font-medium tracking-[-0.02em] break-all text-ink", codeSize(concept.code))}>
                        <Rise text={concept.code} delay={0.18} animate={land} />
                    </div>
                    <motion.div
                        initial={land ? { opacity: 0, y: 4 } : false}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.16, delay: land ? 0.3 : 0, ease: EASE_UI }}
                        className="mt-1 text-[16px] leading-6 font-medium text-ink"
                    >
                        {concept.display}
                    </motion.div>
                    {concept.definition && !compact && (
                        <p className="mt-2 line-clamp-3 text-[14px] leading-[22px] text-ink-2">{concept.definition}</p>
                    )}
                    {note && <div className="mt-2 font-mono text-[12.5px] leading-[18px] text-ink-3">{note}</div>}
                </div>
            ) : loading ? (
                <div className="mt-2 flex h-9 items-center">
                    <Loader2 size={16} strokeWidth={1.7} className="animate-spin text-ink-3" />
                </div>
            ) : (
                <button onClick={onPick} className={cn(cls.lineSm, "mt-2")}>
                    Pick manually
                </button>
            )}
        </div>
    );
}

function Keys({ keys }: { keys: string[] }) {
    return (
        <span className="flex gap-0.5">
            {keys.map((k) => (
                <Kbd key={k}>{k}</Kbd>
            ))}
        </span>
    );
}

export interface StageProps {
    candidate: Candidate | null;
    resolution: Resolution | "loading" | null;
    confirming: boolean;
    copied?: "fhir" | "codes" | null;
    compact?: boolean;
    onCopy: () => void;
    onCopyCodes: () => void;
    onPick: () => void;
    /** ref to the spot a copied slip departs from */
    originRef?: React.Ref<HTMLDivElement>;
}

export function pairOf(candidate: Candidate, resolution: Resolution | "loading" | null) {
    const loading = resolution === "loading" || resolution === null;
    const r = loading ? null : resolution;
    const source = r?.source ?? candidate.sys;
    const fromNamaste = source === "namaste";
    const namaste = r ? r.namaste : fromNamaste ? candidate.concept : null;
    const icd = r ? r.icd : fromNamaste ? null : candidate.concept;
    const state: BridgeState = loading ? "pending" : r!.state;
    return { r, loading, fromNamaste, namaste, icd, state };
}

/** A label that changes on its own button: rolls instead of swapping. */
function Swap({ id, children }: { id: string; children: React.ReactNode }) {
    return (
        <AnimatePresence mode="wait" initial={false}>
            <motion.span
                key={id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.1 }}
            >
                {children}
            </motion.span>
        </AnimatePresence>
    );
}

export default function Stage({ candidate, resolution, confirming, copied, compact, onCopy, onCopyCodes, onPick, originRef }: StageProps) {
    if (!candidate) return null;
    const { r, loading, fromNamaste, namaste, icd, state } = pairOf(candidate, resolution);
    const sim = r?.similarity != null ? r.similarity.toFixed(2) : null;
    const namasteNote =
        r?.via === "meaning" ? `by meaning · similarity ${sim}` : r?.state === "suggested" ? `similarity ${sim}` : undefined;
    const copyable = !loading && !!namaste && !!icd;
    const dir = fromNamaste ? "ltr" : "rtl";

    const nSide = (
        <Side
            side="namaste"
            concept={namaste}
            note={namasteNote}
            land={!fromNamaste && !loading}
            loading={loading && !fromNamaste}
            compact={compact}
            onPick={onPick}
        />
    );
    const iSide = (
        <Side side="icd" concept={icd} land={fromNamaste && !loading} loading={loading && fromNamaste} compact={compact} onPick={onPick} />
    );

    const actions = (
        <div className="flex flex-wrap items-center gap-1.5">
            {state === "none" ? (
                <button onClick={onPick} className={cls.ctaSm}>
                    Pick manually
                    <Keys keys={["⏎"]} />
                </button>
            ) : state === "suggested" ? (
                <button onClick={onCopy} disabled={!copyable} className={cls.ctaSm}>
                    <Swap id={copied === "fhir" ? "done" : confirming ? "c" : "a"}>
                        {copied === "fhir" ? "Accepted and copied" : confirming ? "Press ⏎ again to accept" : "Review and accept"}
                    </Swap>
                    <Keys keys={["⏎"]} />
                </button>
            ) : (
                <button onClick={onCopy} disabled={!copyable} className={cls.ctaSm}>
                    <Swap id={copied === "fhir" ? "done" : "copy"}>{copied === "fhir" ? "Copied" : "Copy FHIR coding"}</Swap>
                    <Keys keys={["⏎"]} />
                </button>
            )}
            <button onClick={onCopyCodes} disabled={!copyable} className={cls.lineSm}>
                <Swap id={copied === "codes" ? "done" : "copy"}>{copied === "codes" ? "Copied" : "Copy codes"}</Swap>
                <Keys keys={["⇧", "⏎"]} />
            </button>
            {state !== "none" && (
                <button onClick={onPick} className={cls.lineSm}>
                    Pick other
                    <Keys keys={["⌘", "P"]} />
                </button>
            )}
        </div>
    );

    if (compact) {
        return (
            <div className="flex flex-col gap-4">
                <StatusLine state={state} />
                <div className={cn(cls.frame, "flex flex-col gap-3 p-4")}>
                    {nSide}
                    <div ref={originRef} className="flex h-10 w-6 items-center justify-center">
                        <div className="rotate-90">
                            <Bridge state={state} w={40} h={12} dir={dir} animate loop />
                        </div>
                    </div>
                    {iSide}
                </div>
                {r?.note && <p className="text-[13px] leading-5 text-ink-3">{r.note}</p>}
                {actions}
            </div>
        );
    }

    return (
        <div className="flex max-w-[880px] flex-col gap-6 px-6 py-6 @wide:px-8 @wide:py-8">
            <div>
                <StatusLine state={state} />
                <AnimatePresence mode="wait" initial={false}>
                    <motion.h2
                        key={state}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.22, ease: EASE_UI }}
                        className="mt-3 text-[22px] leading-7 font-medium tracking-[-0.02em] text-balance text-ink"
                    >
                        {headline(state, namaste, icd, fromNamaste)}
                    </motion.h2>
                </AnimatePresence>
            </div>

            <div className={cn(cls.frame, "grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-start gap-6 p-6")}>
                {nSide}
                {/* the glyph sits on the code line: label 20 + gap 8 + half the 36px code line − half its own height */}
                <div ref={originRef} className="pt-[36px]">
                    <Bridge state={state} w={120} h={20} dir={dir} animate loop />
                </div>
                {iSide}
            </div>

            {r?.note && <p className="text-[13px] leading-5 text-ink-3">{r.note}</p>}
            {actions}
        </div>
    );
}

/** Empty stage: what to do, and the four shapes a pair can take (each quietly running its loop). */
export function Legend() {
    const rows: { s: BridgeState; d: string }[] = [
        { s: "equivalent", d: "Official one-to-one mapping. Safe to dual‑code." },
        { s: "broader", d: "Official, but the ICD term is wider." },
        { s: "suggested", d: "Closest concept by meaning. Review before use." },
        { s: "none", d: "Nothing on record. Pick the counterpart yourself." },
    ];
    return (
        <div className="mx-auto flex max-w-[560px] flex-col px-6 pb-10">
            <Empty icon={<ArrowLeftRight size={20} strokeWidth={1.6} />} title="Pick a result to see its mapping">
                Search a NAMASTE or ICD code, a name, or symptoms in plain words. Every pair takes one of these shapes.
            </Empty>
            <ul className={cn(cls.frame, "flex flex-col gap-1 p-1.5")}>
                {rows.map((r, i) => (
                    <li key={r.s} className={cn(cls.row, "gap-4 py-3")}>
                        <span className="flex w-[72px] flex-none justify-center">
                            <Bridge state={r.s} w={72} h={16} animate loop delay={0.15 + i * 0.18} />
                        </span>
                        <span className="min-w-0">
                            <span className={cn("block text-[14px] leading-5 font-medium", BRIDGE_TONE[r.s])}>{BRIDGE_LABEL[r.s].split(" · ")[0]}</span>
                            <span className="block text-[13px] leading-5 text-pretty text-ink-2">{r.d}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </div>
    );
}
