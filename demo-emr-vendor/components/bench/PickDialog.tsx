"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { searchByMeaning, searchByName, type Candidate, type Sys } from "@/lib/bench";
import { CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";

const EASE = [0.2, 0, 0, 1] as const;

/** Manual counterpart picker, opened with ⌘P for the side that's missing or to override. */
export default function PickDialog({
    open,
    side,
    seed,
    icd,
    onClose,
    onPick,
}: {
    open: boolean;
    side: "namaste" | "icd";
    seed: string;
    icd: "icd11" | "icd10";
    onClose: () => void;
    onPick: (c: Candidate) => void;
}) {
    const [q, setQ] = useState("");
    const [rows, setRows] = useState<Candidate[]>([]);
    const [hints, setHints] = useState<Candidate[]>([]);
    const [active, setActive] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!open) return;
        setQ("");
        setActive(0);
        setHints([]);
        requestAnimationFrame(() => inputRef.current?.focus());
        // picking a NAMASTE counterpart: offer the closest concepts by meaning
        if (side === "namaste" && seed) searchByMeaning(seed).then(setHints).catch(() => {});
    }, [open, seed, side]);

    useEffect(() => {
        if (!open || !q.trim()) {
            setRows([]);
            return;
        }
        const ctl = new AbortController();
        const t = setTimeout(async () => {
            try {
                const all = await searchByName(q, { online: false, icd }, ctl.signal);
                const want: Sys[] = side === "namaste" ? ["namaste"] : ["icd11", "icd10"];
                setRows(all.filter((r) => want.includes(r.sys)).slice(0, 40));
                setActive(0);
            } catch {
                /* aborted */
            }
        }, 100);
        return () => {
            ctl.abort();
            clearTimeout(t);
        };
    }, [q, open, side, icd]);

    const list = q.trim() ? rows : hints;

    const onKey = (e: React.KeyboardEvent) => {
        if (e.key === "Escape") onClose();
        else if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((i) => Math.min(list.length - 1, i + 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((i) => Math.max(0, i - 1));
        } else if (e.key === "Enter" && list[active]) {
            e.preventDefault();
            onPick(list[active]);
        }
    };

    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 flex items-start justify-center bg-[var(--scrim)] px-3 pt-[12vh]"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.08 } }}
                    transition={{ duration: 0.12 }}
                    onMouseDown={(e) => e.target === e.currentTarget && onClose()}
                >
                    <motion.div
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.08 } }}
                        transition={{ duration: 0.12, ease: EASE }}
                        className="w-[min(620px,calc(100vw-24px))] rounded-[20px] bg-[var(--pop-fill)] p-2 text-ink shadow-[var(--pop-shadow)]"
                        onKeyDown={onKey}
                    >
                        <div className="track flex h-12 items-center gap-3 rounded-[12px] px-4">
                            <Search size={16} strokeWidth={1.7} className="flex-none text-ink-3" aria-hidden />
                            <input
                                ref={inputRef}
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder={side === "namaste" ? "Pick a NAMASTE code by name or code" : "Pick an ICD code by name or code"}
                                aria-label="Search"
                                className="min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-3"
                            />
                            <kbd className="key font-sans">Esc</kbd>
                        </div>
                        <ul className="no-scrollbar mt-2 max-h-[min(440px,60vh)] min-h-[120px] overflow-y-auto">
                            {!q.trim() && hints.length > 0 && (
                                <li className="px-3 pt-1 pb-2 text-[12.5px] leading-[18px] text-ink-3">Closest by meaning to &ldquo;{seed}&rdquo;</li>
                            )}
                            {list.length === 0 && (
                                <li className="px-3 py-8 text-center text-[13px] text-ink-3">
                                    {q.trim() ? `No ${side === "namaste" ? "NAMASTE" : "ICD"} code matches "${q}".` : "Type a name or code."}
                                </li>
                            )}
                            {list.map((r, i) => (
                                <li
                                    key={r.key}
                                    onMouseMove={() => setActive(i)}
                                    onClick={() => onPick(r)}
                                    className={cn(
                                        "flex h-12 cursor-default items-center gap-3 rounded-[12px] px-3 transition-colors duration-75",
                                        i === active && "bg-tint/[0.06]"
                                    )}
                                >
                                    <span className="max-w-[220px] flex-none truncate font-mono text-[14px] font-medium text-ink">{r.concept.code}</span>
                                    <span className={cn("min-w-0 flex-1 truncate text-[13px]", i === active ? "text-ink-2" : "text-ink-3")}>
                                        {r.concept.display}
                                    </span>
                                    {i === active && <CornerDownLeft size={12} strokeWidth={1.7} className="flex-none text-ink-2" aria-hidden />}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
