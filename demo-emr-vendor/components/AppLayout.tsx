"use client";

import { useState } from "react";
import { Menu } from "lucide-react";
import Rail, { Mark, NavSheet } from "./Rail";

/** Shell for the secondary pages: the same rail as the home bench. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
    const [nav, setNav] = useState(false);
    return (
        <div className="min-h-screen bg-[#0b0b0c] text-fg">
            <Rail />
            <div className="sticky top-0 z-30 flex h-12 items-center gap-3 border-b border-line bg-[#0b0b0c] px-4 md:hidden">
                <button onClick={() => setNav(true)} className="text-fg-2" aria-label="Open menu">
                    <Menu className="size-4" />
                </button>
                <Mark className="text-fg" />
            </div>
            <NavSheet open={nav} onClose={() => setNav(false)} />
            <main className="md:pl-12">{children}</main>
        </div>
    );
}
