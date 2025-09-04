"use client";

import { useState } from "react";
import Nav from "@/components/Nav";
import SearchBox from "@/components/SearchBox";
import TranslateBox from "@/components/TranslateBox";
import ProblemBox from "@/components/ProblemBox";
import AiSidebar from "@/components/AiSidebar";

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(true);

    return (
        <div className="bg-[#F9FAFB] dark:bg-background">
            {/* Fixed Nav */}
            <div
                className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
                    sidebarOpen ? "right-[350px]" : "right-0"
                }`}
            >
                <Nav />
            </div>

            {/* Main content area */}
            <div className="flex">
                {/* Left side: below the fixed nav */}
                <div
                    className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
                        sidebarOpen ? "pr-[350px]" : "pr-0"
                    } pt-[64px]`}
                >
                    <main className="flex-1 p-8 overflow-y-auto">
                        <div className="max-w-screen-xl mx-auto flex flex-col gap-8">
                            <SearchBox />
                            <div className="flex justify-center gap-8">
                                <ProblemBox />
                                <TranslateBox />
                            </div>
                        </div>
                    </main>
                </div>

                {/* Fixed sidebar on the right */}
                <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </div>
        </div>
    );
}
