"use client";

import React, { useState } from "react";
import NamasteI from "./icons/NamasteI";
import IconI from "./icons/IcdI";
import TranslateIcon from "./icons/translateIcon";
import { useTranslation } from "@/app/context/TranslationContext";
import { useProblemList } from "@/app/context/ProblemListContext";
import { usePatient } from "@/app/context/PatientContext";
import CodeSearchDialog from "./CodeSearchDialog";
import ValidationIcon from "./icons/ValidationIcon";
import { toast, Toaster } from "sonner";

export default function TranslateBox() {
    const { sourceCode, translatedCode, aiSuggestion, isAiRecommendation, loading, mappingType, translate } = useTranslation();
    const { addCondition } = useProblemList();
    const { selectedPatient } = usePatient();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogSystem, setDialogSystem] = useState<
        | "https://example.org/fhir/CodeSystem/namaste"
        | "http://id.who.int/icd11/mms"
    >("https://example.org/fhir/CodeSystem/namaste");

    const isNamasteSource =
        sourceCode?.system === "https://example.org/fhir/CodeSystem/namaste";

    const namasteCode = isNamasteSource ? sourceCode : translatedCode;
    const icdCode = isNamasteSource ? translatedCode : sourceCode;

    const getMappingTypeDisplay = (type: string | null) => {
        if (!type) return null;
        if (type === 'broader mapping') return 'Broader Mapping';
        if (type === 'equivalent') return 'One-to-One';
        return type.charAt(0).toUpperCase() + type.slice(1);
    };

    const getMappingTypeBadgeStyle = (type: string | null) => {
        if (!type) return '';
        if (type === 'broader mapping') return 'bg-orange-100 text-orange-800 border-orange-200';
        if (type === 'equivalent') return 'bg-green-100 text-green-800 border-green-200';
        return 'bg-blue-100 text-blue-800 border-blue-200';
    };

    const handleAddToProblemList = async () => {
        if (!selectedPatient) {
            toast.error("Please select a patient first.");
            return;
        }

        if (!namasteCode || !icdCode) {
            toast.error("Both NAMASTE and ICD codes are required to add to problem list.");
            return;
        }

        try {
            // Add NAMASTE code
            await addCondition(namasteCode);
            
            // Add ICD code
            await addCondition(icdCode);
            
            toast.success("Both codes added to problem list successfully!");
        } catch (error) {
            console.error("Error adding codes to problem list:", error);
            toast.error("Failed to add codes to problem list.");
        }
    };

    return (
        <div
            id="translate-box"
            className="border-2 rounded-lg w-full p-5 dark:bg-card dark:border-border"
        >
            <Toaster richColors position="bottom-right" />
            <div className="flex flex-col md:flex-row justify-between ">
                <h1 className="font-bold text-xl md:text-2xl dark:text-card-foreground">
                    Translate Mapping
                </h1>

                {/* Right side */}
                <div className="flex space-x-4 mt-4 md:mt-0">
                    <div className="text-sm bg-[#3B82F6] text-white flex justify-center items-center py-1 px-2 rounded-sm font-semibold">
                        {loading ? (
                            <>
                                <svg
                                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <circle
                                        className="opacity-25"
                                        cx="12"
                                        cy="12"
                                        r="10"
                                        stroke="currentColor"
                                        strokeWidth="4"
                                    ></circle>
                                    <path
                                        className="opacity-75"
                                        fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                    ></path>
                                </svg>
                                $translate
                            </>
                        ) : (
                            "$translate"
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-5">
                <div
                    className="border-l-5 bg-[#eff6ff] p-5 rounded-md border-[#60A5FA] cursor-pointer dark:bg-secondary dark:border-border dark:text-secondary-foreground dark:hover:bg-secondary/80"
                    onClick={() => {
                        setDialogSystem(
                            "https://example.org/fhir/CodeSystem/namaste"
                        );
                        setDialogOpen(true);
                    }}
                >
                    <h1 className="flex items-center gap-3">
                        <NamasteI />
                        <div className="">
                            <h1 className="font-bold text-[#1D4ED8]">NAMASTE Code</h1>
                            <p className="text-sm md:text-base">
                                {namasteCode
                                    ? `${namasteCode.code} - ${namasteCode.display}`
                                    : "Click to search"}
                            </p>
                        </div>
                    </h1>
                </div>

                {/* Single AI Recommendation inline under NAMASTE when no official mapping */}
                {!translatedCode && isAiRecommendation && aiSuggestion && (
                    <div className="mt-2 rounded-md border border-amber-300 bg-amber-50 p-3 dark:border-yellow-800 dark:bg-yellow-900/20">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="text-sm font-semibold text-amber-800 dark:text-yellow-200">AI Recommendation</div>
                                {mappingType && (
                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getMappingTypeBadgeStyle(mappingType)}`}>
                                        {getMappingTypeDisplay(mappingType)}
                                    </span>
                                )}
                            </div>
                            <span className="text-[10px] text-amber-700 dark:text-yellow-300">No official mapping found</span>
                        </div>
                        <div className="mt-2">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="inline-flex items-center rounded-full bg-sky-600 text-white px-3 py-1 text-sm font-semibold">NAMASTE</span>
                                <span className="font-mono text-lg font-bold text-gray-800 dark:text-gray-200 dark:bg-gray-700 px-3 py-1 rounded border">{aiSuggestion.code}</span>
                            </div>
                            <div className="text-base font-medium leading-snug text-gray-800 dark:text-gray-200">{aiSuggestion.display}</div>
                        </div>
                        <div className="mt-2 text-[11px] text-amber-800 dark:text-yellow-200">AI-suggested closest NAMASTE concept for review.</div>
                    </div>
                )}
            </div>
            <div className="bg-[#E5E7EB] p-2 rounded-full mx-auto mt-3 size-10 flex justify-center items-center dark:bg-muted">
                <TranslateIcon />
            </div>
            <div
                className="border-l-5 bg-[#faf5ff] p-5 mt-3 rounded-md border-[#C084FC] cursor-pointer dark:bg-secondary dark:border-border dark:text-secondary-foreground dark:hover:bg-secondary/80"
                onClick={() => {
                    setDialogSystem("http://id.who.int/icd11/mms");
                    setDialogOpen(true);
                }}
            >
                <h1 className="flex items-center gap-3">
                    <IconI />
                    <div className="">
                        <h1 className="font-bold text-[#6B21A8]">ICD Code</h1>
                        <p className="text-sm md:text-base">
                            {icdCode
                                ? `${icdCode.code} - ${icdCode.display}`
                                : "Click to search"}
                        </p>
                    </div>
                </h1>
            </div>
            {translatedCode && (
                <div className="border-1 border-[#8aebaf] bg-[#effbf4] p-5 mt-5 rounded-md dark:bg-muted dark:border-border dark:text-muted-foreground">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <ValidationIcon />
                            <div className="">
                                <div className="flex items-center gap-2">
                                    <h1 className="font-bold text-[#166534]">
                                        Validation Status
                                    </h1>
                                    {mappingType && (
                                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getMappingTypeBadgeStyle(mappingType)}`}>
                                            {getMappingTypeDisplay(mappingType)}
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs md:text-sm">
                                    Dual coding compliant with India EHR Standards 2016
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={handleAddToProblemList}
                            disabled={!selectedPatient || !namasteCode || !icdCode}
                            className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed text-white px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Add to Problem List
                        </button>
                    </div>
                </div>
            )}
            {/* legacy multi-suggestion block removed */}
            <CodeSearchDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
                onSelect={translate}
                system={dialogSystem}
            />
        </div>
    );
}
