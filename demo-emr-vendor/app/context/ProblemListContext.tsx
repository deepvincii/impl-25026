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
            fullUrl: `urn:uuid:${crypto.randomUUID()}`,
            resource: {
                resourceType: "Patient",
                id: selectedPatient.id.toString(),
                name: [
                    {
                        family: selectedPatient.name,
                        given: [selectedPatient.name],
                    },
                ],
                gender: selectedPatient.gender || "unknown",
                birthDate: selectedPatient.age
                    ? new Date(
                          new Date().getFullYear() - selectedPatient.age,
                          0,
                          1
                      )
                          .toISOString()
                          .split("T")[0]
                    : "1980-01-01",
                meta: {
                    versionId: "1",
                    lastUpdated: new Date().toISOString(),
                },
            },
            request: {
                method: "POST",
                url: "Patient",
            },
        };

        const encounterEntry = {
            fullUrl: `urn:uuid:${crypto.randomUUID()}`,
            resource: {
                resourceType: "Encounter",
                id: `encounter-${selectedPatient.id}-${Date.now()}`,
                status: "finished",
                class: {
                    system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
                    code: "AMB",
                    display: "ambulatory",
                },
                subject: {
                    reference: `Patient/${selectedPatient.id}`,
                },
                period: {
                    start: new Date().toISOString(),
                    end: new Date().toISOString(),
                },
                meta: {
                    versionId: "1",
                    lastUpdated: new Date().toISOString(),
                },
            },
            request: {
                method: "POST",
                url: "Encounter",
            },
        };

        const entries = conditions.flatMap((p) => {
            const { condition, consent } = JSON.parse(p.problem);

            // Ensure condition has proper FHIR structure
            const enhancedCondition = {
                ...condition,
                id:
                    condition.id ||
                    `condition-${
                        selectedPatient.id
                    }-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                subject: {
                    reference: `Patient/${selectedPatient.id}`,
                },
                encounter: {
                    reference: `Encounter/encounter-${
                        selectedPatient.id
                    }-${Date.now()}`,
                },
                meta: {
                    versionId: "1",
                    lastUpdated: new Date().toISOString(),
                },
            };

            const conditionEntry = {
                fullUrl: `urn:uuid:${crypto.randomUUID()}`,
                resource: enhancedCondition,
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
            id: `bundle-patient-${selectedPatient.id}-${Date.now()}`,
            type: "collection",
            timestamp: new Date().toISOString(),
            total: entries.length + 2, // Patient + Encounter + Conditions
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
                        window.location.href = "/audit";
                    },
                },
            });
            // Keep conditions visible after successful save
        } catch (error) {
            toast.error("Save failed", {
                action: {
                    label: "View audit",
                    onClick: () => {
                        window.location.href = "/audit";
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
