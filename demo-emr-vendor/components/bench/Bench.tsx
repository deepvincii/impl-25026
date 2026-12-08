"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Loader2, Search } from "lucide-react";
import Shell from "@/components/metal/Shell";
import { Meta, PageHeader, Segmented } from "@/components/metal/ui";
import CandidateList, { type Section } from "./CandidateList";
import Stage, { Legend, pairOf } from "./Stage";
import Tray, { type Flight } from "./Tray";
import PickDialog from "./PickDialog";
import { useApiStatus } from "@/lib/useApiStatus";
import AiBanner from "./AiBanner";
import { BannerSlot } from "./ParkedBanner";
import {
    resolve,
    searchByMeaning,
    searchByName,
    toCodeableConcept,
    TRY,
    type Candidate,
    type Resolution,
    type TrayItem,
} from "@/lib/bench";

const EASE_UI = [0.23, 1, 0.32, 1] as const; // --ease-ui
type Load = "idle" | "queued" | "loading" | "done" | "error";

function useIsMobile() {
    const [m, setM] = useState(false);
    useEffect(() => {
        const mq = window.matchMedia("(max-width: 767px)");
        setM(mq.matches);
        const on = (e: MediaQueryListEvent) => setM(e.matches);
        mq.addEventListener("change", on);
        return () => mq.removeEventListener("change", on);
    }, []);
    return m;
}


export default function Bench() {
    const ready = useApiStatus() === "ready";
    const isMobile = useIsMobile();
    const inputRef = useRef<HTMLInputElement>(null);
    const originRef = useRef<HTMLDivElement>(null);

    const [query, setQuery] = useState("");
    const [icd, setIcd] = useState<"icd11" | "icd10">("icd11");
    const [online, setOnline] = useState(false);
    const [cacheDate, setCacheDate] = useState<string | null>(null);

    const [nameRows, setNameRows] = useState<Candidate[]>([]);
    const [nameLoad, setNameLoad] = useState<Load>("idle");
    const [meaningRows, setMeaningRows] = useState<Candidate[]>([]);
    const [meaningLoad, setMeaningLoad] = useState<Load>("idle");

    const [activeKey, setActiveKey] = useState<string | null>(null);
    const [resolutions, setResolutions] = useState<Record<string, Resolution | "loading">>({});
    const [confirming, setConfirming] = useState(false);
    const [copied, setCopied] = useState<"fhir" | "codes" | null>(null);

    const [tray, setTray] = useState<TrayItem[]>([]);
    const [flight, setFlight] = useState<Flight | null>(null);
    const [enterPulse, setEnterPulse] = useState(0);
    const [pick, setPick] = useState<{ open: boolean; side: "namaste" | "icd"; seed: string }>({
        open: false,
        side: "icd",
        seed: "",
    });
    const [retry, setRetry] = useState(0);

    /* ── persistence ── */
    useEffect(() => {
        setOnline(localStorage.getItem("icdSearchMode") === "online");
        const v = localStorage.getItem("icdVersion");
        if (v === "icd10" || v === "icd11") setIcd(v);
        const ts = localStorage.getItem("icdLocalLastFetchAt");
        if (ts) setCacheDate(new Date(ts).toLocaleDateString());
        try {
            setTray(JSON.parse(localStorage.getItem("setu-tray") || "[]"));
        } catch {
            /* ignore */
        }
    }, []);
    useEffect(() => localStorage.setItem("icdSearchMode", online ? "online" : "offline"), [online]);
    useEffect(() => localStorage.setItem("icdVersion", icd), [icd]);
    useEffect(() => localStorage.setItem("setu-tray", JSON.stringify(tray)), [tray]);

    const q = query.trim();

    /* ── search by name: every keystroke ── */
    useEffect(() => {
        if (!q) {
            setNameRows([]);
            setNameLoad("idle");
            return;
        }
        const ctl = new AbortController();
        const t = setTimeout(async () => {
            setNameLoad("loading");
            try {
                const rows = await searchByName(q, { online, icd }, ctl.signal);
                setNameRows(rows);
                setNameLoad("done");
                if (!online && !localStorage.getItem("icdLocalLastFetchAt")) {
                    const ts = new Date().toISOString();
                    localStorage.setItem("icdLocalLastFetchAt", ts);
                    setCacheDate(new Date(ts).toLocaleDateString());
                }
            } catch (e) {
                if ((e as Error).name !== "AbortError") setNameLoad("error");
            }
        }, 120);
        return () => {
            ctl.abort();
            clearTimeout(t);
        };
    }, [q, online, icd, retry]);

    /* ── search by meaning: after a pause, 4+ characters, unless the name was exact ── */
    const exactHit =
        nameLoad === "done" && nameRows.some((r) => r.concept.display.toLowerCase() === q.toLowerCase() || r.concept.code.toLowerCase() === q.toLowerCase());
    useEffect(() => {
        if (q.length < 4 || exactHit) {
            setMeaningRows([]);
            setMeaningLoad("idle");
            return;
        }
        if (!ready) {
            setMeaningLoad("queued");
            return;
        }
        const ctl = new AbortController();
        const t = setTimeout(async () => {
            setMeaningLoad("loading");
            try {
                setMeaningRows(await searchByMeaning(q, ctl.signal));
                setMeaningLoad("done");
            } catch (e) {
                if ((e as Error).name !== "AbortError") setMeaningLoad("error");
            }
        }, 350);
        return () => {
            ctl.abort();
            clearTimeout(t);
        };
    }, [q, ready, retry, exactHit]);

    /* ── sections ── */
    const recent = useMemo<Candidate[]>(() => {
        const seen = new Set<string>();
        return tray
            .filter((t) => !seen.has(t.namaste.code) && seen.add(t.namaste.code))
            .slice(0, 4)
            .map((t) => ({
                key: `recent:${t.id}`,
                group: "recent",
                sys: "namaste",
                concept: t.namaste,
                query: t.namaste.code,
            }));
    }, [tray]);

    const sections = useMemo<Section[]>(() => {
        if (!q) {
            const s: Section[] = [];
            if (recent.length) s.push({ id: "recent", title: "Recent", rows: recent });
            s.push({
                id: "try",
                title: "Try",
                rows: TRY,
                footer: (
                    <>
                        One box searches NAMASTE, ICD-11 and ICD-10 by name or code. Symptoms in plain words also
                        search by meaning. <kbd className="key font-sans">⏎</kbd> copies the dual code.
                    </>
                ),
            });
            return s;
        }
        const nameKeys = new Set(nameRows.map((r) => r.key));
        const meaning = meaningRows.filter((r) => !nameKeys.has(r.key));
        const nameDone = nameLoad === "done" || nameLoad === "error";
        const s: Section[] = [
            {
                id: "name",
                title: "By name",
                meta: nameLoad === "loading" && nameRows.length === 0 ? "…" : nameRows.length || "",
                rows: nameRows,
                stale: nameLoad === "loading" && nameRows.length > 0,
                error:
                    nameLoad === "error"
                        ? {
                              text: online ? "WHO live API unreachable." : "Search service unreachable.",
                              actions: [
                                  ...(online ? [{ label: "Switch to offline", onClick: () => setOnline(false) }] : []),
                                  { label: "Retry", onClick: () => setRetry((n) => n + 1) },
                              ],
                          }
                        : undefined,
                empty: nameDone ? (
                    <>
                        No code matches &ldquo;{q}&rdquo;.
                        {q.length >= 4 && (meaningLoad === "loading" || meaningLoad === "queued") && " Searching by meaning…"}
                        {(q.length < 4 || (meaningLoad === "done" && meaning.length === 0)) && (
                            <span className="block">Try a symptom in plain words, or ⌘P to browse.</span>
                        )}
                    </>
                ) : null,
            },
        ];
        if (q.length >= 4 && !exactHit) {
            s.push({
                id: "meaning",
                title: "By meaning",
                meta: meaningLoad === "queued" ? "queued" : meaningLoad === "loading" ? "…" : meaning.length || "",
                rows: meaning,
                stale: meaningLoad === "loading" && meaning.length > 0,
                error: meaningLoad === "error" ? { text: "Semantic search failed.", actions: [{ label: "Retry", onClick: () => setRetry((n) => n + 1) }] } : undefined,
                empty:
                    meaningLoad === "queued"
                        ? "Runs as soon as the engine is ready."
                        : meaningLoad === "done"
                          ? "No close matches. Small model over 136 concepts."
                          : null,
            });
        }
        return s;
    }, [q, recent, nameRows, nameLoad, meaningRows, meaningLoad, online, exactHit]);

    const flat = useMemo(() => sections.flatMap((s) => s.rows), [sections]);
    const active = flat.find((c) => c.key === activeKey) ?? null;

    // keep a row focused so the stage is live while typing
    useEffect(() => {
        if (isMobile) return;
        if (!flat.some((c) => c.key === activeKey)) setActiveKey(q ? (flat[0]?.key ?? null) : null);
    }, [flat, activeKey, q, isMobile]);

    useEffect(() => setConfirming(false), [activeKey]);

    /* ── resolve the focused row ── */
    useEffect(() => {
        if (!active || active.group === "try") return;
        if (active.group === "recent") {
            const t = tray.find((x) => `recent:${x.id}` === active.key);
            if (t && !resolutions[active.key])
                setResolutions((r) => ({
                    ...r,
                    [active.key]: { state: t.state, source: "namaste", namaste: t.namaste, icd: t.icd },
                }));
            return;
        }
        if (resolutions[active.key]) return;
        const c = active;
        const t = setTimeout(async () => {
            setResolutions((r) => ({ ...r, [c.key]: "loading" }));
            try {
                const res = await resolve(c, ready);
                setResolutions((r) => ({ ...r, [c.key]: res }));
            } catch {
                setResolutions((r) => ({
                    ...r,
                    [c.key]: {
                        state: "none",
                        source: c.sys,
                        namaste: c.sys === "namaste" ? c.concept : null,
                        icd: c.sys === "namaste" ? null : c.concept,
                        note: "Translate service unreachable.",
                    },
                }));
            }
        }, 100);
        return () => clearTimeout(t);
    }, [active, resolutions, ready, tray]);

    // once the engine wakes, retry rows that were waiting on it
    useEffect(() => {
        if (!ready) return;
        setResolutions((r) => {
            const next = { ...r };
            for (const [k, v] of Object.entries(next)) if (v !== "loading" && v.note?.includes("engine")) delete next[k];
            return next;
        });
    }, [ready]);

    const resolution = active ? (resolutions[active.key] ?? null) : null;

    /* ── actions ── */
    const openPick = useCallback(() => {
        if (!active || active.group === "try") {
            setPick({ open: true, side: "namaste", seed: q });
            return;
        }
        const r = resolution && resolution !== "loading" ? resolution : null;
        const source = r?.source ?? active.sys;
        setPick({ open: true, side: source === "namaste" ? "icd" : "namaste", seed: active.concept.display });
    }, [active, resolution, q]);

    const onPicked = (picked: Candidate) => {
        setPick((p) => ({ ...p, open: false }));
        if (!active || active.group === "try") {
            setQuery(picked.concept.code);
            inputRef.current?.focus();
            return;
        }
        const r = resolution && resolution !== "loading" ? resolution : null;
        const source = r?.source ?? active.sys;
        const src = source === "namaste" ? (r?.namaste ?? active.concept) : (r?.icd ?? active.concept);
        setResolutions((all) => ({
            ...all,
            [active.key]: {
                state: "manual",
                source,
                namaste: source === "namaste" ? src : picked.concept,
                icd: source === "namaste" ? picked.concept : src,
            },
        }));
        inputRef.current?.focus();
    };

    const copy = async (plain: boolean) => {
        if (!active) return;
        if (active.group === "try") {
            setQuery(active.query!);
            return;
        }
        const { r, namaste, icd: icdC, state } = pairOf(active, resolution);
        if (!r) return;
        if (state === "none" || !namaste || !icdC) {
            openPick();
            return;
        }
        if (state === "suggested" && !confirming) {
            setConfirming(true);
            return;
        }
        const text = plain
            ? `${namaste.code} | ${icdC.code}`
            : JSON.stringify(toCodeableConcept(namaste, icdC, r.state), null, 2);
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            /* clipboard blocked: still record the pair */
        }
        setConfirming(false);
        setEnterPulse((n) => n + 1);
        setCopied(plain ? "codes" : "fhir");
        setTimeout(() => setCopied(null), 1200);

        const id = `${Date.now()}`;
        const item: TrayItem = { id, namaste, icd: icdC, state: r.state, at: Date.now() };
        setTray((t) => [item, ...t.filter((x) => !(x.namaste.code === namaste.code && x.icd.code === icdC.code))]);
        const from = originRef.current?.getBoundingClientRect();
        if (from) setFlight({ id, from });
    };

    const move = (d: 1 | -1) => {
        if (!flat.length) return;
        const i = flat.findIndex((c) => c.key === activeKey);
        const next = flat[(i + d + flat.length) % flat.length] ?? flat[0];
        setActiveKey(next.key);
        document.getElementById(`row-${next.key}`)?.scrollIntoView({ block: "nearest" });
    };

    const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            move(1);
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            move(-1);
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (active?.group === "recent") setQuery(active.query!);
            else copy(e.shiftKey);
        } else if (e.key === "Escape") {
            if (query) setQuery("");
            else inputRef.current?.blur();
        }
    };

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
            if (e.key === "/" && !typing) {
                e.preventDefault();
                inputRef.current?.focus();
            } else if (e.key.toLowerCase() === "p" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                openPick();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [openPick]);

    const choose = (c: Candidate) => {
        if (c.group === "try" || c.group === "recent") {
            setQuery(c.query!);
            if (!isMobile) inputRef.current?.focus();
            return;
        }
        setActiveKey(isMobile && activeKey === c.key ? null : c.key);
        if (!isMobile) inputRef.current?.focus();
    };

    const busy = nameLoad === "loading" || meaningLoad === "loading";
    const showStage = active && active.group !== "try";

    const stage = (compact: boolean) =>
        active && (
            <Stage
                candidate={active}
                resolution={resolution}
                confirming={confirming}
                copied={copied}
                compact={compact}
                onCopy={() => copy(false)}
                onCopyCodes={() => copy(true)}
                onPick={openPick}
                originRef={originRef}
            />
        );

    return (
        <Shell
            onSearch={() => {
                inputRef.current?.focus();
                inputRef.current?.select();
            }}
        >
            <div className="tool-arrive flex min-h-full flex-col @wide:h-full">
                <PageHeader title="Translate" sub="NAMASTE ⇄ ICD">
                    {!ready && (
                        <p className="flex items-center gap-1.5" title="Name and code search already work">
                            <Loader2 size={13} strokeWidth={1.7} className="animate-spin text-ink-3" aria-hidden />
                            Engine warming up
                        </p>
                    )}
                    <Meta label={online ? "Live WHO catalog" : cacheDate ? `Local cache ${cacheDate}` : "Local cache"} />
                </PageHeader>

                {/* filter bar: the one search box, ICD version and source */}
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 px-6 py-4 @wide:px-8">
                    <label className="track flex h-11 min-w-0 flex-1 basis-[320px] items-center gap-2.5 rounded-full px-4 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink">
                        {busy ? (
                            <Loader2 size={15} strokeWidth={1.7} className="flex-none animate-spin text-ink-3" aria-hidden />
                        ) : (
                            <Search size={15} strokeWidth={1.7} className="flex-none text-ink-3" aria-hidden />
                        )}
                        <input
                            ref={inputRef}
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={onKeyDown}
                            autoFocus={!isMobile}
                            spellCheck={false}
                            autoComplete="off"
                            placeholder="Diagnosis, code, or symptoms in plain words"
                            aria-label="Search diagnoses"
                            className="min-w-0 flex-1 bg-transparent text-[14px] outline-none placeholder:text-ink-3"
                        />
                        <kbd className="key font-sans">/</kbd>
                    </label>
                    <Segmented
                        small
                        label="ICD version"
                        value={icd}
                        onChange={setIcd}
                        options={[
                            { value: "icd11", label: "ICD-11" },
                            { value: "icd10", label: "ICD-10" },
                        ]}
                    />
                    <Segmented
                        small
                        label="Search source"
                        value={online ? "online" : "offline"}
                        onChange={(v) => setOnline(v === "online")}
                        options={[
                            { value: "offline", label: "Offline", title: "Search the local cache" },
                            { value: "online", label: "Live WHO", title: "Search the live WHO API" },
                        ]}
                    />
                </div>
                <div className="groove flex-none" />

                {/* list | groove | detail */}
                <div className="grid min-h-0 flex-1 grid-cols-1 @wide:grid-cols-[minmax(340px,420px)_2px_minmax(0,1fr)]">
                    <div className="flex min-h-0 flex-col">
                        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto p-3">
                            <CandidateList
                                sections={sections}
                                activeKey={activeKey}
                                query={q}
                                resolutions={resolutions}
                                onFocus={(k) => !isMobile && setActiveKey(k)}
                                onChoose={choose}
                                renderExpanded={isMobile ? (c) => (c.group !== "try" ? stage(true) : null) : undefined}
                            />
                        </div>
                        {/* the banner keeps its original type (Geist), untouched by the metal restyle */}
                        <div className="hidden shrink-0 font-[family-name:var(--font-geist-sans)] md:block">
                            <BannerSlot>
                                <AiBanner
                                    onTry={(q) => {
                                        setQuery(q);
                                        inputRef.current?.focus();
                                    }}
                                />
                            </BannerSlot>
                        </div>
                    </div>
                    <div className="groove-v hidden @wide:block" />
                    <section className="no-scrollbar hidden min-h-0 overflow-y-auto border-t border-seam md:block @wide:border-t-0">
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.div
                                key={showStage ? active!.key : "legend"}
                                initial={{ opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: EASE_UI } }}
                                exit={{ opacity: 0, transition: { duration: 0.06 } }}
                                className="min-h-full"
                            >
                                {showStage ? stage(false) : <Legend />}
                            </motion.div>
                        </AnimatePresence>
                    </section>
                </div>

                <Tray
                    items={tray}
                    flight={flight}
                    enterPulse={enterPulse}
                    onLanded={() => setFlight(null)}
                    onCopyAll={() =>
                        navigator.clipboard.writeText(
                            JSON.stringify(
                                tray.map((t) => toCodeableConcept(t.namaste, t.icd, t.state)),
                                null,
                                2
                            )
                        )
                    }
                    onClear={() => setTray([])}
                    onRemove={(id) => setTray((t) => t.filter((x) => x.id !== id))}
                />
            </div>

            <PickDialog
                open={pick.open}
                side={pick.side}
                seed={pick.seed}
                icd={icd}
                onClose={() => {
                    setPick((p) => ({ ...p, open: false }));
                    inputRef.current?.focus();
                }}
                onPick={onPicked}
            />
        </Shell>
    );
}
