"use client";

import { useState, useEffect } from "react";
import Nav from "@/components/Nav";
import SearchBox from "@/components/SearchBox";
import TranslateBox from "@/components/TranslateBox";
import ProblemBox from "@/components/ProblemBox";
import PatientHistory from "@/components/PatientHistory";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientBox } from "@/components/PatientBox";
import AiSidebar from "@/components/AiSidebar";
import Tour from "@/components/Tour";
import { driver } from "driver.js";
import "driver.js/dist/driver.css";

export default function Home() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<string>("workspace");

    useEffect(() => {
        const checkScreenSize = () => {
            setSidebarOpen(window.innerWidth >= 768);
        };
        checkScreenSize();
        window.addEventListener("resize", checkScreenSize);
        return () => window.removeEventListener("resize", checkScreenSize);
    }, []);

    useEffect(() => {
        const hasVisited = localStorage.getItem("hasVisited");
        if (!hasVisited) {
            localStorage.setItem("hasVisited", "true");
            const driverObj = driver({
                showProgress: true,
                steps: [
                    {
                        element: "#search-box",
                        popover: {
                            title: "Diagnosis Search & Mapping",
                            description:
                                "Search for NAMASTE and ICD-11 codes here.",
                        },
                    },
                    {
                        element: "#ai-box",
                        popover: {
                            title: "AI Sidebar",
                            description:
                                "Interact with the AI assistant to get relevant codes and information.",
                        },
                    },
                    {
                        element: "#patient-list-box",
                        popover: {
                            title: "Patient List",
                            description:
                                "View and select patients here. To add a condition to a patient, you must first select them from this list.",
                        },
                    },
                    {
                        element: "#problem-box",
                        popover: {
                            title: "Problem List",
                            description:
                                "Add conditions to the selected patient's problem list.",
                        },
                    },
                    {
                        element: "#translate-box",
                        popover: {
                            title: "Translate Mapping",
                            description:
                                "Translate between NAMASTE and ICD-11 codes.",
                        },
                    },
                ],
            });
            driverObj.drive();
        }
    }, []);

    useEffect(() => {
        const applyHash = () => {
            if (window.location.hash === "#history") {
                setActiveTab("history");
            } else {
                setActiveTab("workspace");
            }
        };
        applyHash();
        window.addEventListener("hashchange", applyHash);
        return () => window.removeEventListener("hashchange", applyHash);
    }, []);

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
                {/* Left side: below the fixed nav */}
                <div
                    className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
                        sidebarOpen ? "md:mr-[350px]" : "mr-0"
                    }`}
                >
                    <main className="flex-1 p-4 md:p-8 overflow-y-auto">
                        <div className="max-w-screen-xl mx-auto flex flex-col gap-8">
                            <SearchBox />
                            <TranslateBox />
                            <div className="flex flex-col md:flex-row justify-center gap-8 md:items-start">
                                <PatientBox />
                                <ProblemBox />
                            </div>
                        </div>
                    </main>
                </div>

                {/* Fixed sidebar on the right */}
                <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </div>
            <Tour />
        </div>
    );
}
