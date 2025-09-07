"use client";
import { toast } from "sonner";

import {
    createContext,
    useState,
    ReactNode,
    useContext,
    useEffect,
} from "react";
import { usePatient } from "./PatientContext";

interface Problem {
    id: number;
    patient_id: number;
    problem: string;
}

interface Code {
    code: string;
    display: string;
    system?: string;
    icdCode?: string;
}

interface Consent {
    resourceType: "Consent";
    scope: {
        coding: {
            system: string;
            code: string;
        }[];
    };
    purpose: {
        system: string;
        code: string;
    }[];
    provision: {
        period: {
            start: string;
            end: string;
        };
    };
}

interface ProblemListContextType {
    conditions: Problem[];
    addCondition: (condition: Code, consent?: Consent) => Promise<void>;
    deleteCondition: (problemId: number) => Promise<void>;
    saveConditions: () => Promise<void>;
}

const ProblemListContext = createContext<ProblemListContextType | undefined>(
    undefined
);

export const ProblemListProvider = ({ children }: { children: ReactNode }) => {
    const { selectedPatient } = usePatient();
    const [conditions, setConditions] = useState<Problem[]>([]);

    useEffect(() => {
        const fetchProblems = async () => {
            if (selectedPatient) {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${selectedPatient.id}/problems`
                );
                const data = await res.json();
                setConditions(data);
            } else {
                setConditions([]);
            }
        };
        fetchProblems();
    }, [selectedPatient]);

    const addCondition = async (condition: Code, consent?: Consent) => {
        if (!selectedPatient) {
            toast.error("Please select a patient first.");
            return;
        }

        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/fhir/ConceptMap/$translate`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    source: "http://namaste-health.org/fhir/ValueSet/NAMASTE",
                    target: "http://hl7.org/fhir/sid/icd-11",
                    code: condition.code,
                }),
            }
        );
        const data = await res.json();
        const match = data.parameter.find((p: any) => p.name === "match");
        const concept = match?.part?.[0]?.part?.find(
            (p: any) => p.name === "concept"
        );
        const icdCode = concept?.valueCoding?.code;

        const newCondition = {
            ...condition,
            icdCode,
        };

        const problemRes = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${selectedPatient.id}/problems`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    problem: JSON.stringify({
                        condition: newCondition,
                        consent,
                    }),
                }),
            }
        );
        const problemData = await problemRes.json();
        setConditions((prev) => [...prev, problemData]);
    };

    const deleteCondition = async (problemId: number) => {
        await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/problems/${problemId}`,
            {
                method: "DELETE",
            }
        );
        setConditions((prev) => prev.filter((c) => c.id !== problemId));
    };

    const saveConditions = async () => {
        if (!selectedPatient) {
            toast.error("Please select a patient first.");
            return;
        }

        const patientEntry = {
            fullUrl: "urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8", // This UUID should ideally be dynamic
            resource: {
                resourceType: "Patient",
                id: selectedPatient.id.toString(),
                name: [
                    {
                        family: selectedPatient.name,
                        given: [selectedPatient.name],
                    },
                ],
                gender: "male",
                birthDate: "1980-01-01",
            },
            request: {
                method: "POST",
                url: "Patient",
            },
        };

        const encounterEntry = {
            fullUrl: "urn:uuid:f4d3e2c1-b0a9-4f8e-8d7c-6b5a4d3e2c1b", // This UUID should ideally be dynamic
            resource: {
                resourceType: "Encounter",
                status: "finished",
                class: {
                    system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
                    code: "AMB",
                    display: "ambulatory",
                },
                subject: {
                    reference: "urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8",
                },
                period: {
                    start: new Date().toISOString(),
                    end: new Date().toISOString(),
                },
            },
            request: {
                method: "POST",
                url: "Encounter",
            },
        };

        const entries = conditions.flatMap((p) => {
            const { condition, consent } = JSON.parse(p.problem);
            const conditionEntry = {
                fullUrl: `urn:uuid:${crypto.randomUUID()}`,
                resource: condition,
                request: {
                    method: "POST",
                    url: "Condition",
                },
            };

            if (consent) {
                const consentEntry = {
                    fullUrl: `urn:uuid:${crypto.randomUUID()}`,
                    resource: consent,
                    request: {
                        method: "POST",
                        url: "Consent",
                    },
                };
                return [conditionEntry, consentEntry];
            }

            return [conditionEntry];
        });

        const bundle = {
            resourceType: "Bundle",
            id: `bundle-transaction-${crypto.randomUUID()}`,
            type: "transaction",
            timestamp: new Date().toISOString(),
            entry: [patientEntry, encounterEntry, ...entries],
        };

        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/fhir/bundle`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer mock-abha-token-valid`,
                    },
                    body: JSON.stringify(bundle),
                }
            );

            const data = await res.json();
            toast.success(data.message, {
                description: `Bundle ID: ${data.bundleId}`,
                action: {
                    label: "View Audit",
                    onClick: () => {
                        window.open(
                            `${process.env.NEXT_PUBLIC_API_URL}/audit-log`,
                            "_blank"
                        );
                    },
                },
            });
            // Keep conditions visible after successful save
        } catch (error) {
            toast.error("Save failed", {
                action: {
                    label: "View audit",
                    onClick: () => {
                        window.open(
                            `${process.env.NEXT_PUBLIC_API_URL}/audit-log`,
                            "_blank"
                        );
                    },
                },
            });
            console.error("Failed to save data", error);
        }
    };

    return (
        <ProblemListContext.Provider
            value={{
                conditions,
                addCondition,
                deleteCondition,
                saveConditions,
            }}
        >
            {children}
        </ProblemListContext.Provider>
    );
};

export const useProblemList = () => {
    const context = useContext(ProblemListContext);
    if (context === undefined) {
        throw new Error(
            "useProblemList must be used within a ProblemListProvider"
        );
    }
    return context;
};
