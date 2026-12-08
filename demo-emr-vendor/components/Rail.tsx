"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ChartNoAxesColumn, FileClock, GitCompareArrows, House, Package, Upload, Users, X } from "lucide-react";
import FileUploadDialog from "./FileUploadDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const NAV = [
    { href: "/", label: "Home", icon: House },
    { href: "/bundles", label: "Bundles", icon: Package },
    { href: "/patient-history", label: "Patients", icon: Users },
    { href: "/statistics", label: "Statistics", icon: ChartNoAxesColumn },
    { href: "/audit", label: "Audit trail", icon: FileClock },
    { href: "/change-tracker", label: "Changes", icon: GitCompareArrows },
];

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/** The product mark: a NAMASTE node and an ICD node joined by the "equivalent" bridge. */
export function Mark({ className }: { className?: string }) {
    return (
        <svg width="22" height="10" viewBox="0 0 22 10" className={className} aria-label="NamasteSetu">
            <circle cx="3" cy="5" r="2.5" fill="var(--color-namaste)" />
            <line x1="7" y1="3.5" x2="15" y2="3.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <line x1="7" y1="6.5" x2="15" y2="6.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            <circle cx="19" cy="5" r="2.5" fill="var(--color-icd)" />
        </svg>
    );
}

function Tip({ label }: { label: string }) {
    return (
        <span className="pointer-events-none absolute top-1/2 left-full z-50 ml-2 -translate-x-1 -translate-y-1/2 rounded-md border border-line bg-raised px-2 py-1 text-[12px] whitespace-nowrap text-fg opacity-0 transition-all duration-100 group-hover:translate-x-0 group-hover:opacity-100">
            {label}
        </span>
    );
}

export default function Rail() {
    const pathname = usePathname();
    const [upload, setUpload] = useState(false);

    return (
        <nav className="fixed inset-y-0 left-0 z-40 hidden w-12 flex-col items-center border-r border-line bg-surface md:flex">
            <Link href="/" className="flex h-14 w-full items-center justify-center text-fg">
                <Mark />
            </Link>
            <div className="mt-1 flex flex-col gap-1">
                {NAV.map(({ href, label, icon: Icon }) => {
                    const active = isActive(pathname, href);
                    return (
                        <Link
                            key={href}
                            href={href}
                            className={cn(
                                "group relative flex size-9 items-center justify-center rounded-md transition-colors",
                                active ? "text-fg" : "text-fg-3 hover:bg-raised hover:text-fg-2"
                            )}
                            aria-current={active ? "page" : undefined}
                        >
                            {active && (
                                <motion.span
                                    layoutId="rail-active"
                                    className="absolute inset-0 rounded-md bg-raised"
                                    transition={{ type: "spring", stiffness: 700, damping: 45 }}
                                />
                            )}
                            <Icon className="relative size-4" strokeWidth={1.75} />
                            <Tip label={label} />
                        </Link>
                    );
                })}
            </div>
            <div className="mt-auto mb-3 flex flex-col items-center gap-2">
                <button
                    onClick={() => setUpload(true)}
                    className="group relative flex size-9 items-center justify-center rounded-md text-fg-3 transition-colors hover:bg-raised hover:text-fg-2"
                >
                    <Upload className="size-4" strokeWidth={1.75} />
                    <Tip label="Upload CSV" />
                </button>
                <Avatar className="size-7 ring-1 ring-line">
                    <AvatarImage src="/doc.png" className="object-cover grayscale" />
                    <AvatarFallback className="bg-raised text-[10px] text-fg-2">DR</AvatarFallback>
                </Avatar>
            </div>
            <FileUploadDialog open={upload} onOpenChange={setUpload} />
        </nav>
    );
}

/** Mobile navigation sheet, opened from the command line's menu button. */
export function NavSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
    const pathname = usePathname();
    return (
        <AnimatePresence>
            {open && (
                <motion.div
                    className="fixed inset-0 z-50 bg-black/50 md:hidden"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.12 }}
                    onClick={onClose}
                >
                    <motion.div
                        initial={{ x: "-100%" }}
                        animate={{ x: 0 }}
                        exit={{ x: "-100%" }}
                        transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
                        className="h-full w-64 border-r border-line bg-surface p-3"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-3 flex h-10 items-center justify-between px-2 text-fg">
                            <span className="flex items-center gap-2 text-[13px] font-medium">
                                <Mark /> NamasteSetu
                            </span>
                            <button onClick={onClose} className="text-fg-3" aria-label="Close menu">
                                <X className="size-4" />
                            </button>
                        </div>
                        {NAV.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                onClick={onClose}
                                className={cn(
                                    "flex h-10 items-center gap-3 rounded-md px-3 text-[13px]",
                                    isActive(pathname, href) ? "bg-raised text-fg" : "text-fg-2"
                                )}
                            >
                                <Icon className="size-4" strokeWidth={1.75} />
                                {label}
                            </Link>
                        ))}
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
