"use client";

import { useState, useEffect } from "react";
import SearchBox from "@/components/SearchBox";
import TranslateBox from "@/components/TranslateBox";
import ProblemBox from "@/components/ProblemBox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PatientBox } from "@/components/PatientBox";
import AppLayout from "@/components/AppLayout";
import Tour from "@/components/Tour";

export default function Home() {
    const [activeTab, setActiveTab] = useState<string>("workspace");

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
        <AppLayout>
            <div className="p-4 md:p-8">
                <div className="max-w-screen-xl mx-auto flex flex-col gap-8">
                    <SearchBox />
                    <TranslateBox />
                    <div className="flex flex-col md:flex-row justify-center gap-8 md:items-start">
                        <PatientBox />
                        <ProblemBox />
                    </div>
                </div>
            </div>
            <Tour />
        </AppLayout>
    );
}
