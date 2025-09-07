"use client";

import React, { useEffect, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

interface ConsentDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    condition: any; // Replace with a proper type
}

export default function ConsentDialog({ open, onOpenChange, condition }: ConsentDialogProps) {
    const [consent, setConsent] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open && condition) {
            setLoading(true);
            // Mock consent
            const mockConsent = {
                id: "mock-consent-id",
                scope: {
                    coding: [
                        {
                            code: "patient-privacy",
                        },
                    ],
                },
                purpose: [
                    {
                        display: "Treatment",
                    },
                ],
                provision: {
                    period: {
                        start: new Date().toISOString(),
                        end: new Date().toISOString(),
                    },
                },
            };
            setConsent(mockConsent);
            setLoading(false);
        }
    }, [open, condition]);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>
                        Consent Information for {condition?.display}
                    </DialogTitle>
                </DialogHeader>
                <div className="mt-4">
                    {loading ? (
                        <p>Loading...</p>
                    ) : !consent ? (
                        <p>No consent information found.</p>
                    ) : (
                        <div>
                            <p>ID: {consent.id}</p>
                            <p>Scope: {consent.scope?.coding?.[0]?.code}</p>
                            <p>
                                Purpose of Use: {consent.purpose?.[0]?.display}
                            </p>
                            <p>
                                Validity:{" "}
                                {new Date(
                                    consent.provision?.period?.start
                                ).toLocaleDateString()}{" "}
                                -{" "}
                                {new Date(
                                    consent.provision?.period?.end
                                ).toLocaleDateString()}
                            </p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
