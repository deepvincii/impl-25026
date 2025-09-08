"use client";

import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Activity, Heart, Search, User } from "lucide-react";

interface Patient {
    id: number;
    name: string;
    age?: number;
    gender?: string;
}

export default function PatientHistory() {
    const [patients, setPatients] = useState<Patient[]>([]);
    const [search, setSearch] = useState("");
    const [selectedPatient, setSelectedPatient] = useState<Patient | null>(
        null
    );
    const [conditions, setConditions] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        const fetchPatients = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/patients`
                );
                const data = await res.json();
                setPatients(data);
            } catch (e) {
                console.error(e);
            }
        };
        fetchPatients();
    }, []);

    const filteredPatients = useMemo(() => {
        return patients.filter((p) =>
            (p.name || "").toLowerCase().includes(search.toLowerCase())
        );
    }, [patients, search]);

    const handleSelectPatient = async (patient: Patient) => {
        setSelectedPatient(patient);
        setLoading(true);
        try {
            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${patient.id}/problems`
            );
            const data = await res.json();
            setConditions(data);
        } catch (e) {
            console.error(e);
            setConditions([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            id="patient-history"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
            {/* Left: Patient search and list */}
            <Card className="md:col-span-1">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Search className="w-5 h-5" /> Patient History
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="mb-3">
                        <Input
                            placeholder="Search patient by name"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <ScrollArea className="h-[360px]">
                        <div className="space-y-2">
                            {filteredPatients.map((p) => (
                                <button
                                    key={p.id}
                                    onClick={() => handleSelectPatient(p)}
                                    className={`w-full text-left border rounded p-3 hover:bg-gray-50 dark:hover:bg-muted/50 ${
                                        selectedPatient?.id === p.id
                                            ? "bg-gray-50 dark:bg-muted"
                                            : ""
                                    }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                            <User className="w-4 h-4 text-gray-500" />
                                            <span className="font-medium">
                                                {p.name}
                                            </span>
                                        </div>
                                        <span className="text-xs text-gray-500">
                                            {(p.gender || "").toString()}{" "}
                                            {p.age ? `• ${p.age}` : ""}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>

            {/* Right: Selected patient's conditions */}
            <Card className="md:col-span-2">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Activity className="w-5 h-5" /> Conditions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {!selectedPatient ? (
                        <div className="text-center py-12 text-gray-500">
                            Select a patient to view their medical history
                        </div>
                    ) : loading ? (
                        <div className="text-center py-12 text-gray-500">
                            Loading conditions...
                        </div>
                    ) : conditions.length === 0 ? (
                        <div className="text-center py-12 text-gray-500">
                            No conditions recorded for {selectedPatient.name}
                        </div>
                    ) : (
                        <ScrollArea className="h-[420px]">
                            <div className="space-y-3">
                                {conditions.map((problem) => {
                                    const { condition } = JSON.parse(
                                        problem.problem
                                    );
                                    return (
                                        <div
                                            key={problem.id}
                                            className="border rounded-lg p-4"
                                        >
                                            <div className="flex items-start justify-between mb-2">
                                                <div className="flex items-center gap-2">
                                                    <Heart className="w-4 h-4 text-red-500" />
                                                    <span className="font-medium text-base">
                                                        {condition.display}
                                                    </span>
                                                </div>
                                                <div className="flex gap-2 flex-wrap">
                                                    <Badge variant="secondary">
                                                        NAMASTE:{" "}
                                                        {condition.code}
                                                    </Badge>
                                                    {condition.icdCode && (
                                                        <Badge className="bg-green-100 text-green-800 border-green-200">
                                                            ICD-11:{" "}
                                                            {condition.icdCode}
                                                        </Badge>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                                                <div>
                                                    <span className="font-medium text-gray-600">
                                                        Source System:
                                                    </span>
                                                    <div className="text-xs text-gray-500 mt-1 break-all">
                                                        {condition.system ||
                                                            "http://namaste-health.org/fhir/CodeSystem/NAMASTE"}
                                                    </div>
                                                </div>
                                                {condition.meta
                                                    ?.lastUpdated && (
                                                    <div>
                                                        <span className="font-medium text-gray-600">
                                                            Last Updated:
                                                        </span>
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            {new Date(
                                                                condition.meta.lastUpdated
                                                            ).toLocaleString()}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                            {condition.icdCode && (
                                                <div className="mt-3">
                                                    <Badge className="bg-green-100 text-green-800 border-green-200">
                                                        Dual Coded (NAMASTE +
                                                        ICD-11)
                                                    </Badge>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </ScrollArea>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}
