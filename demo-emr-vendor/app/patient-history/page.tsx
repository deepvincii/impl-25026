"use client";

import { useState } from "react";
import AppLayout from "@/components/AppLayout";
import PatientHistory from "@/components/PatientHistory";

export default function PatientHistoryPage() {
    return (
        <AppLayout>
            <div className="p-4 md:p-8">
                <div className="max-w-screen-xl mx-auto flex flex-col gap-8">
                    <PatientHistory />
                </div>
            </div>
        </AppLayout>
    );
}
