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
import { Button } from "@/components/ui/button";

interface Condition {
    code: string;
    display: string;
    system?: string;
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

    const fhirConditionsJson = JSON.stringify(
        conditions.map(generateFhirCondition),
        null,
        2
    );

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
                                        onClick={() =>
                                            saveConditions(
                                                conditions.map(
                                                    generateFhirCondition
                                                )
                                            )
                                        }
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
                        {conditions.map((condition, i) => (
                            <li
                                key={i}
                                className="border flex justify-start items-center rounded-md p-3 bg-gray-50 text-sm text-gray-800 dark:bg-muted dark:border-border dark:text-muted-foreground"
                            >
                                <h1 className="font-normal text-lg md:text-xl">
                                    {condition.display}
                                </h1>
                                <kbd className="ml-auto mr-0 bg-muted text-dark-foreground pointer-events-none inline-flex h-5 items-center gap-1 rounded border px-1.5 font-mono text-[8px] md:text-[10px] font-normal opacity-100 select-none dark:bg-muted dark:text-muted-foreground">
                                    {condition.system ==
                                    "https://example.org/fhir/CodeSystem/namaste"
                                        ? "Namaste"
                                        : "ICD-11"}
                                </kbd>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
            <AddConditionDialog
                open={dialogOpen}
                onOpenChange={setDialogOpen}
            />
        </div>
    );
}
