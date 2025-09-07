"use client";

import React, { useState } from "react";
import { useProblemList } from "@/app/context/ProblemListContext";
import { Toaster } from "sonner";

import AddConditionDialog from "./AddConditionDialog";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

import VersionHistoryDialog from "./VersionHistoryDialog"; // Import the new component
import ConsentDialog from "./ConsentDialog"; // Import the new component

interface Condition {
    code: string;
    display: string;
    system?: string;
    namasteCode?: string;
    icdCode?: string;
    meta?: {
        versionId: string;
        lastUpdated: string;
    };
    security?: {
        system: string;
        code: string;
    }[];
}

const generateFhirCondition = (condition: Condition) => {
    const now = new Date().toISOString().slice(0, -5) + "Z"; // FHIR date format

    return {
        resourceType: "Condition",
        clinicalStatus: {
            coding: [
                {
                    system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                    code: "active",
                    display: "Active",
                },
            ],
        },
        verificationStatus: {
            coding: [
                {
                    system: "http://terminology.hl7.org/CodeSystem/condition-ver-status",
                    code: "confirmed",
                    display: "Confirmed",
                },
            ],
        },
        category: [
            {
                coding: [
                    {
                        system: "http://terminology.hl7.org/CodeSystem/condition-category",
                        code: "problem-list-item",
                        display: "Problem List Item",
                    },
                ],
            },
        ],
        code: {
            text: condition.display,
            coding: [
                {
                    system: condition.system || "http://snomed.info/sct",
                    code: condition.code,
                    display: condition.display,
                },
            ],
        },
        subject: {
            reference: "urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8", // Placeholder
        },
        encounter: {
            reference: "urn:uuid:f4d3e2c1-b0a9-4f8e-8d7c-6b5a4d3e2c1b", // Placeholder
        },
        recordedDate: now,
    };
};

export default function ProblemBox() {
    const { conditions, saveConditions } = useProblemList();
    const [dialogOpen, setDialogOpen] = useState(false);
    const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
    const [consentDialogOpen, setConsentDialogOpen] = useState(false);
    const [selectedCondition, setSelectedCondition] =
        useState<Condition | null>(null);

    const fhirConditionsJson = JSON.stringify(
        conditions.map(({ condition }) => generateFhirCondition(condition)),
        null,
        2
    );

    const handleHistoryClick = (condition: Condition) => {
        setSelectedCondition(condition);
        setHistoryDialogOpen(true);
    };

    const handleConsentClick = (condition: Condition) => {
        setSelectedCondition(condition);
        setConsentDialogOpen(true);
    };

    return (
        <div
            id="problem-box"
            className="border-2 rounded-lg w-full p-5 dark:bg-card dark:border-border"
        >
            <Toaster richColors position="bottom-right" />
            <div className="flex flex-col md:flex-row justify-between ">
                <h1 className="font-bold text-xl md:text-2xl dark:text-card-foreground">
                    Problem List
                </h1>

                {/* Right side */}
                <div className="flex space-x-4 mt-4 md:mt-0">
                    <button
                        onClick={() => setDialogOpen(true)}
                        className="text-sm bg-blue-500 text-white flex justify-center items-center py-2 px-4 rounded-md font-bold dark:bg-blue-600 dark:hover:bg-blue-700 cursor-pointer"
                    >
                        + Add condition
                    </button>
                    {conditions.length > 0 && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button
                                    variant="default"
                                    className="text-sm bg-[#10B981] text-white flex justify-center items-center py-1 px-2 rounded-sm font-semibold"
                                >
                                    Save Data
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>
                                        Confirm Data Submission
                                    </AlertDialogTitle>
                                    <div className="text-sm text-muted-foreground mt-2">
                                        Review the FHIR Condition data before
                                        submission:
                                    </div>
                                </AlertDialogHeader>
                                <AlertDialogDescription asChild>
                                    <pre className="mt-2 p-2 bg-gray-100 rounded-md text-xs overflow-auto max-h-60 dark:bg-background dark:text-foreground">
                                        {fhirConditionsJson}
                                    </pre>
                                </AlertDialogDescription>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>
                                        Cancel
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                        onClick={() => saveConditions()}
                                    >
                                        Confirm Submission
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                </div>
            </div>
            <div className="mt-4">
                {conditions.length === 0 ? (
                    <p className="text-gray-500 dark:text-muted-foreground">
                        No conditions added.
                    </p>
                ) : (
                    <ul className="space-y-2">
                        {conditions.map(({ condition }, i) => (
                            <li
                                key={i}
                                className="border  items-center rounded-md p-3 bg-gray-50 text-sm text-gray-800 dark:bg-muted dark:border-border dark:text-muted-foreground"
                            >
                                <div className="flex justify-between w-full">
                                    <div>
                                        <h1 className="font-semibold text-md md:text-lg">
                                            {condition.display}
                                        </h1>
                                        <p className="text-[#4B5563] ">
                                            Active since:{" "}
                                            {new Date().toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div>
                                        <Badge
                                            variant="outline"
                                            className="bg-[#FEE2E2] text-[#991B1B]"
                                        >
                                            Active
                                        </Badge>
                                    </div>
                                </div>
                                <div className="flex gap-4 mt-3">
                                    <div className="bg-[#e0ecfc] p-4 rounded-md  w-full">
                                        <h1 className="text-[#1E40AF] font-semibold text-md">
                                            NAMASTE
                                        </h1>
                                        <p>{condition.code}</p>
                                    </div>
                                    <div className="bg-[#f4eaff] p-4 rounded-md  w-full">
                                        <h1 className="text-[#6B21A8] font-semibold text-md">
                                            ICD-11
                                        </h1>
                                        <p>{condition.icdCode}</p>
                                    </div>
                                </div>
                                {/* <kbd className="ml-auto mr-4 bg-muted text-dark-foreground pointer-events-none inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[8px] md:text-[10px] font-normal opacity-100 select-none dark:bg-muted dark:text-muted-foreground">
                                    {condition.system ==
                                    "https://example.org/fhir/CodeSystem/namaste"
                                        ? "Namaste"
                                        : "ICD-11"}
                                </kbd>
                                <div className="mt-2 flex justify-between text-xs text-gray-500">
                                    <div>
                                        <p className="font-semibold">
                                            Verification Status
                                        </p>
                                        <Badge variant="outline">
                                            Confirmed
                                        </Badge>
                                    </div>
                                    <div>
                                        <p className="font-semibold">
                                            Recorded Date
                                        </p>
                                        <p>{new Date().toLocaleDateString()}</p>
                                    </div>
                                </div> */}
                                <div className="mt-4 flex space-x-2">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            handleHistoryClick(condition)
                                        }
                                    >
                                        History
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                            handleConsentClick(condition)
                                        }
                                    >
                                        View Consent
                                    </Button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <AddConditionDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
            {selectedCondition && (
                <>
                    <VersionHistoryDialog
                        open={historyDialogOpen}
                        onOpenChange={setHistoryDialogOpen}
                        condition={selectedCondition}
                    />
                    <ConsentDialog
                        open={consentDialogOpen}
                        onOpenChange={setConsentDialogOpen}
                        condition={selectedCondition}
                    />
                </>
            )}
        </div>
    );
}
