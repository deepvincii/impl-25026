"use client";

import { useState, useEffect } from "react";
import Nav from "./Nav";
import AiSidebar from "./AiSidebar";

interface AppLayoutProps {
    children: React.ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    useEffect(() => {
        const checkScreenSize = () => {
            setSidebarOpen(window.innerWidth >= 768);
        };
        checkScreenSize();
        window.addEventListener("resize", checkScreenSize);
        return () => window.removeEventListener("resize", checkScreenSize);
    }, []);

    return (
        <div className="bg-[#F9FAFB] dark:bg-background min-h-screen">
            {/* Fixed Nav */}
            <div
                className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
                    sidebarOpen ? "md:pr-[350px]" : ""
                } w-full`}
            >
                <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
            </div>

            {/* Main content area */}
            <div className="flex pt-16">
                {/* Left side: below the fixed nav */}
                <div
                    className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
                        sidebarOpen ? "md:mr-[350px]" : "mr-0"
                    }`}
                >
                    <main className="flex-1 overflow-y-auto">
                        {children}
                    </main>
                </div>

                {/* Fixed sidebar on the right */}
                <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </div>
        </div>
    );
}
