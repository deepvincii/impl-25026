"use client";
// Sidebar + inset panel, after the mono-metal-ui skill's references/source/Shell.tsx.
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChartNoAxesColumn, FileClock, GitCompareArrows, House, Menu, Package, Search, Sun, Upload, Users, X } from "lucide-react";
import { AnimatePresence } from "motion/react";
import { ParkedCard, ParkedContext, useParkedState } from "@/components/bench/ParkedBanner";
import { Avatar } from "./ui";

const NAV = [
    [
        { href: "/", label: "Home", Icon: House },
        { href: "/bundles", label: "Bundles", Icon: Package },
        { href: "/patient-history", label: "Patients", Icon: Users },
    ],
    [
        { href: "/statistics", label: "Statistics", Icon: ChartNoAxesColumn },
        { href: "/audit", label: "Audit trail", Icon: FileClock },
        { href: "/change-tracker", label: "Changes", Icon: GitCompareArrows },
    ],
];

const row =
    "relative flex h-[var(--row,34px)] w-full flex-none items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[13.5px] transition-colors duration-100";
const rowIdle = "text-ink-2 hover:bg-tint/[0.04] hover:text-ink active:bg-tint/[0.08]";
/** parked: this build is only the translator. Reads as off, still answers a click with the banner. */
const rowParked = "text-ink-3 opacity-60 hover:bg-tint/[0.035] hover:opacity-80 active:bg-tint/[0.06]";

/** NamasteSetu mark in the theme's ink: two nodes joined by the equivalence rails. */
function Logo({ size = 20 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
            <rect x="1" y="1" width="22" height="22" rx="5" style={{ fill: "var(--color-ink)" }} />
            <circle cx="6.5" cy="12" r="2.2" style={{ fill: "var(--color-shell)" }} />
            <circle cx="17.5" cy="12" r="2.2" style={{ fill: "var(--color-shell)" }} />
            <path
                d="M9.6 10.7h4.8M9.6 13.3h4.8"
                fill="none"
                strokeWidth="1.3"
                strokeLinecap="round"
                style={{ stroke: "var(--color-shell)" }}
            />
        </svg>
    );
}

function useTheme(): [boolean, () => void] {
    const [light, setLight] = useState(false);
    useEffect(() => setLight(document.documentElement.dataset.theme === "light"), []);
    const toggle = useCallback(() => {
        const next = !(document.documentElement.dataset.theme === "light");
        const apply = () => {
            if (next) document.documentElement.dataset.theme = "light";
            else delete document.documentElement.dataset.theme;
            document.querySelector("meta[name=theme-color]")?.setAttribute("content", next ? "#e8e8e8" : "#050505");
            try {
                localStorage.setItem("setu:theme", next ? "light" : "dark");
            } catch {}
            setLight(next);
        };
        const d = document as Document & {
            startViewTransition?: (cb: () => void) => unknown;
        };
        if (d.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) d.startViewTransition(apply);
        else apply();
    }, []);
    return [light, toggle];
}

function SidebarBody({ onSearch, onParked }: { onSearch: () => void; onParked: (label: string) => void }) {
    const path = usePathname();
    const [light, toggleTheme] = useTheme();
    return (
        <>
            <Link
                className="flex h-9 flex-none items-center gap-2.5 rounded-[8px] px-2.5 transition-colors duration-100 hover:bg-tint/[0.04] active:bg-tint/[0.08]"
                href="/"
            >
                <Logo />
                <span className="text-[15px] font-semibold tracking-[-0.01em] text-ink">NamasteSetu</span>
            </Link>
            <button
                type="button"
                onClick={onSearch}
                className="track mt-3 flex h-9 w-full flex-none items-center gap-2 rounded-[11px] pl-2.5 pr-2 text-left text-[13.5px] text-ink-3 transition-[color,transform] duration-100 hover:text-ink-2 active:translate-y-px"
            >
                <Search size={15} strokeWidth={1.7} aria-hidden />
                <span className="flex-1">Search codes</span>
                <kbd className="key font-sans">⌘K</kbd>
            </button>
            <nav
                aria-label="Main"
                className="nav-rail no-scrollbar mt-4 flex min-h-0 flex-1 flex-col gap-[var(--row-gap,3px)] overflow-y-auto px-px py-px"
            >
                <span aria-hidden className="nav-pill tile rounded-[10px]" />
                {NAV.map((group, gi) => (
                    <div key={gi} className="contents">
                        {gi > 0 && <div className="groove my-3 flex-none" />}
                        {group.map(({ href, label, Icon }) => {
                            const active = href === "/" ? path === "/" : path.startsWith(href);
                            if (href !== "/" && !active)
                                return (
                                    <button
                                        key={href}
                                        type="button"
                                        aria-disabled="true"
                                        onClick={() => onParked(label)}
                                        className={`${row} ${rowParked}`}
                                    >
                                        <span className="relative flex-none glyph">
                                            <Icon size={16} strokeWidth={1.6} aria-hidden />
                                        </span>
                                        <span className="relative min-w-0 flex-1 truncate">{label}</span>
                                    </button>
                                );
                            return (
                                <Link
                                    key={href}
                                    href={href}
                                    aria-current={active ? "page" : undefined}
                                    data-anchor={active ? "" : undefined}
                                    className={`${row} ${active ? "font-medium text-ink" : rowIdle}`}
                                >
                                    <span className={`relative flex-none ${active ? "glyph-on" : "glyph"}`}>
                                        <Icon size={16} strokeWidth={1.6} aria-hidden />
                                    </span>
                                    <span className="relative min-w-0 flex-1 truncate">{label}</span>
                                </Link>
                            );
                        })}
                    </div>
                ))}
            </nav>
            <div className="groove my-3 flex-none" />
            <div className="relative flex flex-none flex-col gap-[var(--row-gap,3px)]">
                <button type="button" aria-disabled="true" onClick={() => onParked("Upload CSV")} className={`${row} ${rowParked}`}>
                    <span className="glyph flex-none">
                        <Upload size={16} strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 truncate">Upload CSV</span>
                </button>
                <button type="button" role="switch" aria-checked={light} onClick={toggleTheme} className={`${row} ${rowIdle}`}>
                    <span className="glyph flex-none">
                        <Sun size={16} strokeWidth={1.6} aria-hidden />
                    </span>
                    <span className="min-w-0 flex-1 truncate">White mode</span>
                    <span aria-hidden className="switch" />
                </button>
                <div className={`${row} mt-1 h-11! text-ink-2`}>
                    <Avatar initials="DR" size={26} />
                    <span className="min-w-0 flex-1 leading-[18px]">
                        <span className="block truncate text-ink">Doctor</span>
                        <span className="block truncate text-[12px] text-ink-3">Demo EMR</span>
                    </span>
                </div>
            </div>
        </>
    );
}

export default function Shell({ children, onSearch }: { children: React.ReactNode; onSearch: () => void }) {
    const menu = useRef<HTMLDialogElement>(null);
    const parkedState = useParkedState();
    const { parked, close: unpark } = parkedState;
    const park = useCallback(
        (label: string) => {
            menu.current?.close();
            parkedState.park(label);
        },
        [parkedState.park], // eslint-disable-line react-hooks/exhaustive-deps
    );
    const search = useCallback(() => {
        menu.current?.close();
        onSearch();
    }, [onSearch]);

    useEffect(() => {
        const onKey = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                search();
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [search]);

    return (
        <ParkedContext.Provider value={parkedState}>
            <div className="flex h-dvh overflow-hidden bg-shell text-ink">
                <a
                    href="#main"
                    className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-[8px] focus:bg-ink focus:px-3 focus:py-2 focus:text-[13px] focus:font-medium focus:text-shell"
                >
                    Skip to content
                </a>
                <aside className="sidebar-fit hidden h-dvh w-[248px] flex-none flex-col p-3 pr-3 lg:flex">
                    <SidebarBody onSearch={search} onParked={park} />
                </aside>
                <div className="flex min-w-0 flex-1 flex-col">
                    <header className="flex h-12 flex-none items-center gap-1 px-2 lg:hidden">
                        <button
                            type="button"
                            aria-label="Open menu"
                            onClick={() => menu.current?.showModal()}
                            className="flex size-10 items-center justify-center rounded-[10px] text-ink-2"
                        >
                            <Menu size={18} strokeWidth={1.7} />
                        </button>
                        <Link className="flex h-10 items-center gap-2 rounded-[8px] px-1" href="/">
                            <Logo size={18} />
                            <span className="text-[15px] font-semibold tracking-[-0.01em]">NamasteSetu</span>
                        </Link>
                        <button
                            type="button"
                            aria-label="Search"
                            onClick={search}
                            className="ml-auto flex size-10 items-center justify-center rounded-[10px] text-ink-2"
                        >
                            <Search size={18} strokeWidth={1.7} />
                        </button>
                        <dialog
                            ref={menu}
                            aria-label="Menu"
                            className="m-0 h-dvh max-h-dvh w-[280px] max-w-[85vw] bg-shell p-3 text-ink backdrop:bg-[var(--scrim)]"
                            onClick={(e) => e.target === e.currentTarget && menu.current?.close()}
                        >
                            <div className="sidebar-fit flex h-full flex-col">
                                <button
                                    type="button"
                                    aria-label="Close menu"
                                    onClick={() => menu.current?.close()}
                                    className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-[10px] text-ink-2"
                                >
                                    <X size={18} strokeWidth={1.7} />
                                </button>
                                <SidebarBody onSearch={search} onParked={park} />
                            </div>
                        </dialog>
                    </header>
                    <div className="relative mx-1.5 mb-1.5 min-h-0 flex-1 overflow-hidden rounded-[18px] bg-panel lg:mx-0 lg:mt-2 lg:mr-2 lg:mb-2">
                        <main id="main" tabIndex={-1} className="no-scrollbar @container h-full overflow-y-auto outline-none">
                            {children}
                        </main>
                        <div aria-hidden className="pointer-events-none absolute inset-0 rounded-[18px] shadow-[var(--panel-rim)]" />
                    </div>
                </div>
                {/* below md the AI banner's slot is hidden, so the warning rises from the bottom edge instead */}
                <div className="pointer-events-none fixed inset-x-0 bottom-1 z-40 md:hidden">
                    <AnimatePresence>
                        {parked && <ParkedCard key="parked" parked={parked} onClose={unpark} className="pointer-events-auto" />}
                    </AnimatePresence>
                </div>
            </div>
        </ParkedContext.Provider>
    );
}
