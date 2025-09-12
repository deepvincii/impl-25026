"use client";

import React, { useState } from "react";
import NamasteI from "./icons/NamasteI";
import IconI from "./icons/IcdI";
import TranslateIcon from "./icons/translateIcon";
import { useTranslation } from "@/app/context/TranslationContext";
import CodeSearchDialog from "./CodeSearchDialog";
import ValidationIcon from "./icons/ValidationIcon";

export default function TranslateBox() {
    const { sourceCode, translatedCode, aiSuggestion, isAiRecommendation, loading, translate } = useTranslation();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [dialogSystem, setDialogSystem] = useState<
        | "https://example.org/fhir/CodeSystem/namaste"
        | "http://id.who.int/icd11/mms"
    >("https://example.org/fhir/CodeSystem/namaste");

    const isNamasteSource =
        sourceCode?.system === "https://example.org/fhir/CodeSystem/namaste";

    const namasteCode = isNamasteSource ? sourceCode : translatedCode;
    const icdCode = isNamasteSource ? translatedCode : sourceCode;

    return (
        <div
            id="translate-box"
            className="border-2 rounded-lg w-full p-5 dark:bg-card dark:border-border"
        >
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
                            <div className="text-sm font-semibold text-amber-800 dark:text-yellow-200">AI Recommendation</div>
                            <span className="text-[10px] text-amber-700 dark:text-yellow-300">No official mapping found</span>
                        </div>
                        <div className="mt-2">
                            <div className="flex items-center gap-3 mb-3">
                                <span className="inline-flex items-center rounded-full bg-sky-600 text-white px-3 py-1 text-sm font-semibold">NAMASTE</span>
                                <span className="font-mono text-lg font-bold text-gray-800 dark:text-gray-200 dark:bg-gray-700 px-3 py-1 rounded border">{aiSuggestion.code}</span>
                            </div>
                            <div className="text-base font-medium leading-snug text-gray-800 dark:text-gray-200">{aiSuggestion.display}</div>
                            {((aiSuggestion as any).description || aiSuggestion.definition) && (
                                <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">{(aiSuggestion as any).description || aiSuggestion.definition}</div>
                            )}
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
                    <h1 className="flex items-center gap-3">
                        <ValidationIcon />
                        <div className="">
                            <h1 className="font-bold text-[#166534]">
                                Validation Status
                            </h1>
                        </div>
                        <p className="text-xs md:text-sm">
                            Dual coding compliant with India EHR Standards 2016
                        </p>
                    </h1>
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
