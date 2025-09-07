"use client";

import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

interface VersionHistoryDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    condition: any; // Replace with a proper type
}

export default function VersionHistoryDialog({ open, onOpenChange, condition }: VersionHistoryDialogProps) {
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && condition) {
            setLoading(true);
            // Mock history to simulate version tracking
            const mockHistory = [
                {
                    resource: {
                        ...condition,
                        meta: {
                            versionId: "1",
                            lastUpdated: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
                        },
                        clinicalStatus: {
                            coding: [
                                {
                                    system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                    code: "remission",
                                    display: "Remission",
                                },
                            ],
                        },
                    },
                },
                {
                    resource: {
                        ...condition,
                        meta: {
                            versionId: "2",
                            lastUpdated: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
                        },
                        clinicalStatus: {
                            coding: [
                                {
                                    system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                    code: "active",
                                    display: "Active",
                                },
                            ],
                        },
                    },
                },
                {
                    resource: {
                        ...condition,
                        meta: {
                            versionId: "3",
                            lastUpdated: new Date().toISOString(), // Today
                        },
                    },
                },
            ];
            setHistory(mockHistory.reverse()); // Show newest first
            setLoading(false);
        }
    }, [open, condition]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Version History for &quot;{condition?.display}&quot;</DialogTitle>
                </DialogHeader>
                <div className="mt-4">
                    {loading ? (
                        <p>Loading history...</p>
                    ) : history.length === 0 ? (
                        <p>No history found for this condition.</p>
                    ) : (
                        <div className="space-y-4">
                            <p className="text-sm text-gray-500">
                                This is a mock history to demonstrate version tracking. In a real application, this would be the actual history of the resource.
                            </p>
                            <ul className="space-y-4">
                                {history.map((version, i) => (
                                    <li key={i} className="border rounded-md p-4 bg-gray-50 text-sm text-gray-800">
                                        <div className="flex justify-between items-center">
                                            <span className="font-semibold text-lg">Version {version.resource.meta.versionId}</span>
                                            <span className="text-xs text-gray-500">
                                                {new Date(version.resource.meta.lastUpdated).toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="mt-2">
                                            <p><span className="font-semibold">Clinical Status:</span> {version.resource.clinicalStatus?.coding[0]?.display}</p>
                                            {/* Add more fields here to show changes */}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
