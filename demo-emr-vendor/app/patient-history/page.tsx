"use client";

import { useState } from "react";
import Nav from "@/components/Nav";
import AiSidebar from "@/components/AiSidebar";
import PatientHistory from "@/components/PatientHistory";

export default function PatientHistoryPage() {
    const [sidebarOpen, setSidebarOpen] = useState(true);
    return (
        <div className="bg-[#F9FAFB] dark:bg-background">
            {/* Fixed Nav */}
            <div
                className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
                    sidebarOpen ? "md:pr-[350px]" : ""
                } w-full`}
            >
                <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
            </div>

            {/* Main content area */}
            <div className="flex pt-[64px]">
                <div
                    className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
                        sidebarOpen ? "md:mr-[350px]" : "mr-0"
                    }`}
                >
                    <main className="flex-1 p-4 md:p-8 overflow-y-auto pt-20">
                        <div className="max-w-screen-xl mx-auto flex flex-col gap-8">
                            <PatientHistory />
                        </div>
                    </main>
                </div>

                {/* Fixed sidebar on the right */}
                <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </div>
        </div>
    );
}
