"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Upload,
    Download,
    Search,
    Eye,
    FileText,
    CheckCircle,
    AlertCircle,
    ArrowLeft,
    RefreshCw,
    Plus,
    Trash2,
    Package,
    User,
    Calendar,
    Activity,
    Shield,
    Database,
    Heart,
    Stethoscope,
    User2,
} from "lucide-react";
import Link from "next/link";
import { useProblemList } from "@/app/context/ProblemListContext";
import { usePatient } from "@/app/context/PatientContext";
import AiSidebar from "@/components/AiSidebar";
import Nav from "@/components/Nav";
// Using native select instead of custom component

interface FHIRBundle {
    id: string;
    resourceType: "Bundle";
    type:
        | "collection"
        | "document"
        | "message"
        | "transaction"
        | "transaction-response"
        | "batch"
        | "batch-response"
        | "history"
        | "searchset"
        | "collection";
    timestamp: string;
    total: number;
    entry: FHIRResource[];
    status: "success" | "error" | "pending";
    patientId?: string;
    encounterId?: string;
    consentId?: string;
    // Database fields
    bundle_data?: any;
    bundle_type?: string;
    total_resources?: number;
    dual_coded_resources?: number;
}

interface FHIRResource {
    resource: {
        resourceType: string;
        id: string;
        [key: string]: any;
    };
    fullUrl?: string;
    request?: {
        method: string;
        url: string;
    };
}

interface BundleStats {
    totalPatients: number;
    totalBundles: number;
    successfulBundles: number;
    pendingBundles: number;
    errorBundles: number;
    totalResources: number;
    dualCodedResources: number;
}

export default function BundleManagerPage() {
    const [bundles, setBundles] = useState<FHIRBundle[]>([]);
    const [stats, setStats] = useState<BundleStats>({
        totalPatients: 0,
        totalBundles: 0,
        successfulBundles: 0,
        pendingBundles: 0,
        errorBundles: 0,
        totalResources: 0,
        dualCodedResources: 0,
    });
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedBundle, setSelectedBundle] = useState<FHIRBundle | null>(
        null
    );
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(true);

    // Problem list context
    const { conditions } = useProblemList();
    const { selectedPatient } = usePatient();

    // Local patient management for bundles page
    const [localPatients, setLocalPatients] = useState<any[]>([]);
    const [localSelectedPatient, setLocalSelectedPatient] = useState<any>(null);
    const [localConditions, setLocalConditions] = useState<any[]>([]);

    useEffect(() => {
        const fetchData = async () => {
            const patients = await fetchLocalPatients();
            fetchBundles(patients);
        };
        fetchData();
    }, []);

    // Fetch patients for local selection
    const fetchLocalPatients = async () => {
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/patients`
            );
            const data = await response.json();
            setLocalPatients(data);
            return data;
        } catch (error) {
            console.error("Failed to fetch patients:", error);
            return [];
        }
    };

    // Fetch conditions for selected patient
    const fetchLocalConditions = async (patientId: number) => {
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/patients/${patientId}/problems`
            );
            const data = await response.json();
            setLocalConditions(data);
        } catch (error) {
            console.error("Failed to fetch conditions:", error);
            setLocalConditions([]);
        }
    };

    // Handle local patient selection
    const handleLocalPatientSelect = (patientId: string) => {
        const patient = localPatients.find(
            (p) => p.id.toString() === patientId
        );
        setLocalSelectedPatient(patient);
        if (patient) {
            fetchLocalConditions(patient.id);
        } else {
            setLocalConditions([]);
        }
    };

    const fetchBundles = async (patients: any[]) => {
        setLoading(true);
        try {
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/bundles`
            );
            if (response.ok) {
                const data = await response.json();

                // Transform bundles from database format to frontend format
                const transformedBundles = (data.bundles || []).map(
                    (bundle: any) => {
                        // If bundle_data exists, parse it and merge with bundle metadata
                        if (bundle.bundle_data) {
                            try {
                                // Handle both string and object bundle_data
                                const bundleData =
                                    typeof bundle.bundle_data === "string"
                                        ? JSON.parse(bundle.bundle_data)
                                        : bundle.bundle_data;

                                return {
                                    ...bundleData,
                                    id: bundle.id,
                                    patientId: bundle.patient_id,
                                    encounterId: bundle.encounter_id,
                                    status: bundle.status,
                                    total:
                                        bundle.total_resources ||
                                        bundleData.total ||
                                        0,
                                    dual_coded_resources:
                                        bundle.dual_coded_resources || 0,
                                    // Ensure we have the entry array
                                    entry: bundleData.entry || [],
                                };
                            } catch (error) {
                                console.error(
                                    "Error parsing bundle data:",
                                    error
                                );
                                // Return basic bundle info even if parsing fails
                                return {
                                    id: bundle.id,
                                    resourceType: "Bundle",
                                    type: bundle.bundle_type || "collection",
                                    timestamp: bundle.timestamp,
                                    total: bundle.total_resources || 0,
                                    entry: [],
                                    status: bundle.status,
                                    patientId: bundle.patient_id,
                                    encounterId: bundle.encounter_id,
                                    dual_coded_resources:
                                        bundle.dual_coded_resources || 0,
                                };
                            }
                        }
                        // Return basic bundle info if no bundle_data
                        return {
                            id: bundle.id,
                            resourceType: "Bundle",
                            type: bundle.bundle_type || "collection",
                            timestamp: bundle.timestamp,
                            total: bundle.total_resources || 0,
                            entry: [],
                            status: bundle.status,
                            patientId: bundle.patient_id,
                            encounterId: bundle.encounter_id,
                            dual_coded_resources:
                                bundle.dual_coded_resources || 0,
                        };
                    }
                );

                console.log("Transformed bundles:", transformedBundles);
                setBundles(transformedBundles);
                // Merge API stats with computed totals and ensure totalPatients is accurate
                const apiStats = data.stats || {};
                setStats({
                    totalPatients:
                        patients?.length || localPatients.length || 0,
                    totalBundles: apiStats.totalBundles ?? 0,
                    successfulBundles: apiStats.successfulBundles ?? 0,
                    pendingBundles: apiStats.pendingBundles ?? 0,
                    errorBundles: apiStats.errorBundles ?? 0,
                    totalResources: apiStats.totalResources ?? 0,
                    dualCodedResources: apiStats.dualCodedResources ?? 0,
                });
            } else {
                // Mock data for demonstration
                const mockBundles: FHIRBundle[] = [
                    {
                        id: "bundle-001",
                        resourceType: "Bundle",
                        type: "collection",
                        timestamp: new Date().toISOString(),
                        total: 3,
                        status: "success",
                        patientId: "patient-001",
                        encounterId: "encounter-001",
                        entry: [
                            {
                                resource: {
                                    resourceType: "Patient",
                                    id: "patient-001",
                                    name: [
                                        { given: ["Rajesh"], family: "Kumar" },
                                    ],
                                    gender: "male",
                                    birthDate: "1985-03-15",
                                },
                            },
                            {
                                resource: {
                                    resourceType: "Condition",
                                    id: "condition-001",
                                    code: {
                                        coding: [
                                            {
                                                system: "http://namaste-codes.org",
                                                code: "AAE-01-Amavata",
                                                display: "Amavata",
                                            },
                                            {
                                                system: "http://hl7.org/fhir/sid/icd-11",
                                                code: "FA20",
                                                display: "Rheumatoid arthritis",
                                            },
                                        ],
                                    },
                                    subject: {
                                        reference: "Patient/patient-001",
                                    },
                                },
                            },
                            {
                                resource: {
                                    resourceType: "Encounter",
                                    id: "encounter-001",
                                    status: "finished",
                                    class: {
                                        system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
                                        code: "AMB",
                                    },
                                    subject: {
                                        reference: "Patient/patient-001",
                                    },
                                },
                            },
                        ],
                    },
                    {
                        id: "bundle-002",
                        resourceType: "Bundle",
                        type: "collection",
                        timestamp: new Date(
                            Date.now() - 86400000
                        ).toISOString(),
                        total: 2,
                        status: "success",
                        patientId: "patient-002",
                        entry: [
                            {
                                resource: {
                                    resourceType: "Patient",
                                    id: "patient-002",
                                    name: [
                                        { given: ["Priya"], family: "Sharma" },
                                    ],
                                    gender: "female",
                                    birthDate: "1990-07-22",
                                },
                            },
                            {
                                resource: {
                                    resourceType: "Condition",
                                    id: "condition-002",
                                    code: {
                                        coding: [
                                            {
                                                system: "http://namaste-codes.org",
                                                code: "AAE-02-Sandhigatavata",
                                                display: "Sandhigata vata",
                                            },
                                            {
                                                system: "http://hl7.org/fhir/sid/icd-11",
                                                code: "FA00.Z",
                                                display: "Osteoarthritis",
                                            },
                                        ],
                                    },
                                    subject: {
                                        reference: "Patient/patient-002",
                                    },
                                },
                            },
                        ],
                    },
                ];
                setBundles(mockBundles);
                setStats({
                    totalPatients:
                        patients?.length || localPatients.length || 0,
                    totalBundles: mockBundles.length,
                    successfulBundles: mockBundles.filter(
                        (b) => b.status === "success"
                    ).length,
                    pendingBundles: 0,
                    errorBundles: 0,
                    totalResources: mockBundles.reduce(
                        (sum, b) => sum + b.total,
                        0
                    ),
                    dualCodedResources: mockBundles.reduce(
                        (sum, b) =>
                            sum +
                            b.entry.filter(
                                (e) =>
                                    e.resource.resourceType === "Condition" &&
                                    e.resource.code?.coding?.length >= 2
                            ).length,
                        0
                    ),
                });
            }
        } catch (error) {
            console.error("Error fetching bundles:", error);
            // Set empty stats when there's an error
            setStats({
                totalPatients: patients?.length || localPatients.length || 0,
                totalBundles: 0,
                successfulBundles: 0,
                pendingBundles: 0,
                errorBundles: 0,
                totalResources: 0,
                dualCodedResources: 0,
            });
        } finally {
            setLoading(false);
        }
    };

    // Refresh helper to always recompute patients before fetching bundles
    const handleRefresh = async () => {
        const patients = await fetchLocalPatients();
        await fetchBundles(patients);
    };

    const handleFileUpload = async (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const formData = new FormData();
            formData.append("bundle", file);

            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/bundles/upload`,
                {
                    method: "POST",
                    body: formData,
                }
            );

            if (response.ok) {
                const result = await response.json();
                console.log("Bundle uploaded successfully:", result);
                await handleRefresh(); // Refresh the list
            } else {
                console.error("Failed to upload bundle");
            }
        } catch (error) {
            console.error("Error uploading bundle:", error);
        } finally {
            setUploading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "success":
                return (
                    <Badge className="bg-green-100 text-green-800 border-green-200">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Success
                    </Badge>
                );
            case "error":
                return (
                    <Badge
                        variant="destructive"
                        className="bg-red-100 text-red-800 border-red-200"
                    >
                        <AlertCircle className="w-3 h-3 mr-1" />
                        Error
                    </Badge>
                );
            case "pending":
                return (
                    <Badge
                        variant="secondary"
                        className="bg-yellow-100 text-yellow-800 border-yellow-200"
                    >
                        <Activity className="w-3 h-3 mr-1" />
                        Pending
                    </Badge>
                );
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    const getResourceTypeBadge = (resourceType: string) => {
        const colors = {
            Patient: "bg-blue-100 text-blue-800 border-blue-200",
            Condition: "bg-red-100 text-red-800 border-red-200",
            Encounter: "bg-green-100 text-green-800 border-green-200",
            Observation: "bg-purple-100 text-purple-800 border-purple-200",
            Procedure: "bg-orange-100 text-orange-800 border-orange-200",
            Medication: "bg-indigo-100 text-indigo-800 border-indigo-200",
        };
        return (
            <Badge
                className={`${
                    colors[resourceType as keyof typeof colors] ||
                    "bg-gray-100 text-gray-800 border-gray-200"
                } border`}
            >
                <Database className="w-3 h-3 mr-1" />
                {resourceType}
            </Badge>
        );
    };

    const filteredBundles = bundles.filter(
        (bundle) =>
            bundle.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            bundle.patientId
                ?.toLowerCase()
                .includes(searchTerm.toLowerCase()) ||
            bundle.encounterId?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleBundleSelection = (bundle: FHIRBundle) => {
        // Ensure the bundle has the correct structure for viewing
        const bundleForViewing = {
            ...bundle,
            entry: bundle.entry || bundle.bundle_data?.entry || [],
            total: bundle.total || bundle.total_resources || 0,
        };
        setSelectedBundle(bundleForViewing);
    };

    const renderResourceDetails = (resource: FHIRResource) => {
        const { resourceType, id, ...rest } = resource.resource;

        return (
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    {getResourceTypeBadge(resourceType)}
                    <span className="text-sm text-gray-500 font-mono">
                        ID: {id}
                    </span>
                </div>

                {resourceType === "Patient" && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">
                                {rest.name?.[0]?.given?.[0]}{" "}
                            </span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div className="flex items-center gap-2">
                                <Calendar className="w-3 h-3 text-gray-400" />
                                <span>
                                    <strong>DOB:</strong> {rest.birthDate}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <User className="w-3 h-3 text-gray-400" />
                                <span>
                                    <strong>Gender:</strong> {rest.gender}
                                </span>
                            </div>
                        </div>
                        {rest.meta && (
                            <div className="text-xs text-gray-500">
                                <strong>Last Updated:</strong>{" "}
                                {rest.meta.lastUpdated}
                            </div>
                        )}
                    </div>
                )}

                {resourceType === "Condition" && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Activity className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">Diagnosis</span>
                        </div>
                        {rest.code?.coding?.map(
                            (coding: any, index: number) => (
                                <div
                                    key={index}
                                    className="p-2 bg-gray-50 dark:bg-muted rounded border"
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-sm">
                                        <div>
                                            <span className="font-medium text-gray-600">
                                                System:
                                            </span>
                                            <div className="font-mono text-xs break-all">
                                                {coding.system}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-600">
                                                Code:
                                            </span>
                                            <div className="flex items-center gap-2">
                                                <span className="font-mono">
                                                    {coding.code}
                                                </span>
                                                {/* Label the code system clearly */}
                                                {typeof coding.system ===
                                                    "string" &&
                                                coding.system.includes(
                                                    "icd-11"
                                                ) ? (
                                                    <Badge className="bg-green-100 text-green-800 border-green-200">
                                                        ICD-11
                                                    </Badge>
                                                ) : (
                                                    <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                                                        NAMASTE
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-600">
                                                Display:
                                            </span>
                                            <div>{coding.display}</div>
                                        </div>
                                    </div>
                                </div>
                            )
                        )}
                        <div className="flex items-center gap-2">
                            {rest.code?.coding?.length >= 2 ? (
                                <Badge className="bg-green-100 text-green-800 border-green-200">
                                    <CheckCircle className="w-3 h-3 mr-1" />
                                    Dual Coded (NAMASTE + ICD-11)
                                </Badge>
                            ) : (
                                <Badge variant="secondary">
                                    <AlertCircle className="w-3 h-3 mr-1" />
                                    Single Coding
                                </Badge>
                            )}
                        </div>
                        {rest.subject && (
                            <div className="text-xs text-gray-500">
                                <strong>Subject:</strong>{" "}
                                {rest.subject.reference}
                            </div>
                        )}
                        {rest.encounter && (
                            <div className="text-xs text-gray-500">
                                <strong>Encounter:</strong>{" "}
                                {rest.encounter.reference}
                            </div>
                        )}
                    </div>
                )}

                {resourceType === "Encounter" && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">Encounter</span>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                            <div>
                                <span className="font-medium text-gray-600">
                                    Status:
                                </span>
                                <Badge variant="outline" className="ml-2">
                                    {rest.status}
                                </Badge>
                            </div>
                            <div>
                                <span className="font-medium text-gray-600">
                                    Class:
                                </span>
                                <span className="ml-2">
                                    {rest.class?.code} ({rest.class?.display})
                                </span>
                            </div>
                        </div>
                        {rest.period && (
                            <div className="text-xs text-gray-500">
                                <strong>Period:</strong> {rest.period.start} -{" "}
                                {rest.period.end}
                            </div>
                        )}
                        {rest.subject && (
                            <div className="text-xs text-gray-500">
                                <strong>Subject:</strong>{" "}
                                {rest.subject.reference}
                            </div>
                        )}
                    </div>
                )}

                {resourceType === "Consent" && (
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <Shield className="w-4 h-4 text-gray-500" />
                            <span className="font-medium">Consent</span>
                        </div>
                        <div className="text-sm text-gray-600">
                            <div>
                                <strong>Scope:</strong>{" "}
                                {rest.scope?.coding?.[0]?.code ||
                                    "Not specified"}
                            </div>
                            <div>
                                <strong>Purpose:</strong>{" "}
                                {rest.purpose?.[0]?.code || "Not specified"}
                            </div>
                        </div>
                        {rest.provision && (
                            <div className="text-xs text-gray-500">
                                <strong>Provision Period:</strong>{" "}
                                {rest.provision.period?.start || "N/A"} -{" "}
                                {rest.provision.period?.end || "N/A"}
                            </div>
                        )}
                    </div>
                )}

                {/* Generic resource info for other types */}
                {!["Patient", "Condition", "Encounter", "Consent"].includes(
                    resourceType
                ) && (
                    <div className="space-y-2">
                        <div className="text-sm text-gray-600">
                            <strong>Resource Type:</strong> {resourceType}
                        </div>
                        {rest.meta && (
                            <div className="text-xs text-gray-500">
                                <strong>Last Updated:</strong>{" "}
                                {rest.meta.lastUpdated}
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="bg-[#F9FAFB] dark:bg-background">
            {/* Fixed Nav */}
            <div
                className={`fixed top-0 left-0 z-10 bg-white border-b transition-all duration-300 ease-in-out dark:bg-card dark:border-border ${
                    sidebarOpen ? "md:pr-[350px]" : ""
                } w-full`}
            >
                <Nav toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
            </div>

            {/* Main content area */}
            <div className="flex pt-[64px]">
                {/* Left side: below the fixed nav */}
                <div
                    className={`flex-1 flex flex-col max-auto transition-all duration-300 ease-in-out ${
                        sidebarOpen ? "md:mr-[350px]" : "mr-0"
                    }`}
                >
                    <div className="container mx-auto p-4 md:p-8 pt-20">
                        <div className="flex items-center justify-between mb-6">
                            <Link
                                href="/"
                                className="flex items-center text-gray-600 hover:text-gray-900 dark:text-muted-foreground dark:hover:text-foreground"
                            >
                                <Button variant="outline" size="sm">
                                    <ArrowLeft className="w-4 h-4 mr-2" />
                                    Back
                                </Button>
                            </Link>
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900 dark:text-foreground">
                                    FHIR Bundle Manager
                                </h1>
                                <p className="text-gray-600 dark:text-muted-foreground">
                                    Upload, view, and manage FHIR R4 compliant
                                    bundles with dual coding
                                </p>
                            </div>
                        </div>

                        {/* Bundle Statistics */}
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">
                                                {stats.totalBundles}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Total Bundles
                                            </p>
                                        </div>
                                        <Package className="w-8 h-8 text-blue-500" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-green-600">
                                                {stats.successfulBundles}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Successful
                                            </p>
                                        </div>
                                        <CheckCircle className="w-8 h-8 text-green-500" />
                                    </div>
                                </CardContent>
                            </Card>

                            {/* <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-yellow-600">
                                    {stats.pendingBundles}
                                </div>
                                <p className="text-xs text-gray-500">Pending</p>
                            </div>
                            <Activity className="w-8 h-8 text-yellow-500" />
                        </div>
                    </CardContent>
                </Card> */}

                            {/* <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-red-600">
                                    {stats.errorBundles}
                                </div>
                                <p className="text-xs text-gray-500">Errors</p>
                            </div>
                            <AlertCircle className="w-8 h-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card> */}

                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-blue-600">
                                                {stats.totalPatients}
                                            </div>
                                            <p className="text-xs text-blue-500">
                                                Total Patients
                                            </p>
                                        </div>
                                        <User2 className="w-8 h-8 text-blue-500" />
                                    </div>
                                </CardContent>
                            </Card>
                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-purple-600">
                                                {stats.totalResources}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Total Resources
                                            </p>
                                        </div>
                                        <Database className="w-8 h-8 text-purple-500" />
                                    </div>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardContent className="p-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-2xl font-bold text-indigo-600">
                                                {stats.dualCodedResources}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Dual Coded
                                            </p>
                                        </div>
                                        <Shield className="w-8 h-8 text-indigo-500" />
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Main Content */}
                        <Tabs defaultValue="bundles" className="space-y-4">
                            <TabsList className="grid w-full grid-cols-1">
                                <TabsTrigger value="bundles">
                                    Bundle List
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent value="bundles" className="space-y-4">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Package className="w-5 h-5" />
                                            FHIR Bundles (
                                            {filteredBundles.length})
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div className="flex items-center gap-4 mb-4">
                                            <div className="relative flex-1">
                                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                                <Input
                                                    placeholder="Search bundles by ID, patient, or encounter..."
                                                    value={searchTerm}
                                                    onChange={(e) =>
                                                        setSearchTerm(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="pl-10"
                                                />
                                            </div>
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={handleRefresh}
                                            >
                                                <RefreshCw className="w-4 h-4 mr-2" />
                                                Refresh
                                            </Button>
                                        </div>

                                        <ScrollArea className="h-[600px]">
                                            <div className="space-y-2">
                                                {loading ? (
                                                    <div className="text-center py-8">
                                                        <Activity className="w-8 h-8 animate-spin mx-auto mb-4" />
                                                        <p>
                                                            Loading bundles...
                                                        </p>
                                                    </div>
                                                ) : filteredBundles.length ===
                                                  0 ? (
                                                    <div className="text-center py-8">
                                                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                        <p className="text-gray-500">
                                                            No bundles found
                                                        </p>
                                                    </div>
                                                ) : (
                                                    filteredBundles.map(
                                                        (bundle) => (
                                                            <div
                                                                key={bundle.id}
                                                                className="border rounded-lg overflow-hidden"
                                                            >
                                                                {/* Bundle Header - Always Visible */}
                                                                <div
                                                                    className="p-4 hover:bg-gray-50 dark:hover:bg-muted transition-colors cursor-pointer"
                                                                    onClick={() =>
                                                                        handleBundleSelection(
                                                                            bundle
                                                                        )
                                                                    }
                                                                >
                                                                    <div className="flex items-start justify-between mb-3">
                                                                        <div>
                                                                            <h3 className="font-semibold">
                                                                                {
                                                                                    bundle.id
                                                                                }
                                                                            </h3>
                                                                            <p className="text-sm text-gray-600">
                                                                                Type:{" "}
                                                                                {bundle.type ||
                                                                                    bundle.bundle_type ||
                                                                                    "Unknown"}{" "}
                                                                                |
                                                                                Resources:{" "}
                                                                                {bundle.total ||
                                                                                    bundle.total_resources ||
                                                                                    0}
                                                                            </p>
                                                                            {bundle.patientId && (
                                                                                <p className="text-sm text-gray-600">
                                                                                    Patient:{" "}
                                                                                    {
                                                                                        bundle.patientId
                                                                                    }
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                        {getStatusBadge(
                                                                            bundle.status
                                                                        )}
                                                                    </div>
                                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                                        <Calendar className="w-4 h-4" />
                                                                        {new Date(
                                                                            bundle.timestamp
                                                                        ).toLocaleString()}
                                                                    </div>
                                                                </div>

                                                                {/* Bundle Details - Show when selected */}
                                                                {selectedBundle?.id ===
                                                                    bundle.id && (
                                                                    <div className="border-t bg-gray-50 dark:bg-muted/50 p-4">
                                                                        <div className="space-y-4">
                                                                            {/* Bundle Metadata */}
                                                                            {/* <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                                <div className="bg-white dark:bg-background p-3 rounded border">
                                                                    <div className="text-sm text-gray-600">
                                                                        Bundle
                                                                        Type
                                                                    </div>
                                                                    <div className="font-medium">
                                                                        {bundle.type ||
                                                                            bundle.bundle_type ||
                                                                            "Unknown"}
                                                                    </div>
                                                                </div>
                                                                <div className="bg-white dark:bg-background p-3 rounded border">
                                                                    <div className="text-sm text-gray-600">
                                                                        Total
                                                                        Resources
                                                                    </div>
                                                                    <div className="font-medium">
                                                                        {bundle.total ||
                                                                            bundle.total_resources ||
                                                                            0}
                                                                    </div>
                                                                </div>
                                                                <div className="bg-white dark:bg-background p-3 rounded border">
                                                                    <div className="text-sm text-gray-600">
                                                                        Dual
                                                                        Coded
                                                                    </div>
                                                                    <div className="font-medium">
                                                                        {bundle.dual_coded_resources ||
                                                                            0}
                                                                    </div>
                                                                </div>
                                                            </div> */}

                                                                            {/* Patient & Encounter Info */}
                                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                                                {bundle.patientId && (
                                                                                    <div className="bg-white dark:bg-background p-3 rounded border">
                                                                                        <div className="text-sm text-gray-600 mb-2">
                                                                                            Patient
                                                                                            Information
                                                                                        </div>
                                                                                        <div className="text-sm">
                                                                                            <div>
                                                                                                <strong>
                                                                                                    ID:
                                                                                                </strong>{" "}
                                                                                                {
                                                                                                    bundle.patientId
                                                                                                }
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                )}
                                                                                {bundle.encounterId && (
                                                                                    <div className="bg-white dark:bg-background p-3 rounded border">
                                                                                        <div className="text-sm text-gray-600 mb-2">
                                                                                            Encounter
                                                                                            Information
                                                                                        </div>
                                                                                        <div className="text-sm">
                                                                                            <div>
                                                                                                <strong>
                                                                                                    ID:
                                                                                                </strong>{" "}
                                                                                                {
                                                                                                    bundle.encounterId
                                                                                                }
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                )}
                                                                            </div>

                                                                            {/* Resources Details */}
                                                                            <div className="bg-white dark:bg-background p-3 rounded border">
                                                                                <h4 className="font-semibold mb-3 flex items-center gap-2">
                                                                                    <Database className="w-4 h-4" />
                                                                                    FHIR
                                                                                    Resources
                                                                                    (
                                                                                    {bundle.total ||
                                                                                        bundle.total_resources ||
                                                                                        0}

                                                                                    )
                                                                                </h4>
                                                                                <ScrollArea className="h-[300px]">
                                                                                    <div className="space-y-2">
                                                                                        {(() => {
                                                                                            const entries =
                                                                                                bundle.entry ||
                                                                                                bundle
                                                                                                    .bundle_data
                                                                                                    ?.entry ||
                                                                                                [];
                                                                                            if (
                                                                                                !Array.isArray(
                                                                                                    entries
                                                                                                ) ||
                                                                                                entries.length ===
                                                                                                    0
                                                                                            ) {
                                                                                                return (
                                                                                                    <div className="text-center py-4 text-gray-500">
                                                                                                        No
                                                                                                        resources
                                                                                                        found
                                                                                                    </div>
                                                                                                );
                                                                                            }
                                                                                            return entries.map(
                                                                                                (
                                                                                                    entry,
                                                                                                    index
                                                                                                ) => (
                                                                                                    <div
                                                                                                        key={
                                                                                                            index
                                                                                                        }
                                                                                                        className="border rounded p-3"
                                                                                                    >
                                                                                                        {renderResourceDetails(
                                                                                                            entry
                                                                                                        )}
                                                                                                    </div>
                                                                                                )
                                                                                            );
                                                                                        })()}
                                                                                    </div>
                                                                                </ScrollArea>
                                                                            </div>

                                                                            {/* Close Button */}
                                                                            <div className="flex justify-end">
                                                                                <Button
                                                                                    variant="outline"
                                                                                    size="sm"
                                                                                    onClick={(
                                                                                        e
                                                                                    ) => {
                                                                                        e.stopPropagation();
                                                                                        setSelectedBundle(
                                                                                            null
                                                                                        );
                                                                                    }}
                                                                                >
                                                                                    <Trash2 className="w-4 h-4 mr-2" />
                                                                                    Close
                                                                                    Details
                                                                                </Button>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )
                                                    )
                                                )}
                                            </div>
                                        </ScrollArea>
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            <TabsContent
                                value="conditions"
                                className="space-y-4"
                            >
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                            <Stethoscope className="w-5 h-5" />
                                            Diseases & Conditions
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        {/* Patient Selector */}
                                        <div className="mb-6">
                                            <div className="flex items-center gap-4">
                                                <div className="flex items-center gap-2">
                                                    <User className="w-4 h-4 text-gray-500" />
                                                    <span className="font-medium">
                                                        Select Patient:
                                                    </span>
                                                </div>
                                                <select
                                                    onChange={(e) =>
                                                        handleLocalPatientSelect(
                                                            e.target.value
                                                        )
                                                    }
                                                    className="w-[300px] h-10 px-3 py-2 border border-input bg-background rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                                    defaultValue=""
                                                >
                                                    <option value="" disabled>
                                                        Choose a patient to view
                                                        conditions
                                                    </option>
                                                    {localPatients.map(
                                                        (patient) => (
                                                            <option
                                                                key={patient.id}
                                                                value={patient.id.toString()}
                                                            >
                                                                {patient.name}{" "}
                                                                (Age:{" "}
                                                                {patient.age},{" "}
                                                                {patient.gender}
                                                                )
                                                            </option>
                                                        )
                                                    )}
                                                </select>
                                            </div>
                                        </div>

                                        {localSelectedPatient ? (
                                            <div className="space-y-4">
                                                {/* Patient Information */}
                                                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <User className="w-5 h-5 text-blue-600" />
                                                        <span className="font-semibold text-blue-800 dark:text-blue-200">
                                                            {
                                                                localSelectedPatient.name
                                                            }
                                                        </span>
                                                    </div>
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-blue-700 dark:text-blue-300">
                                                        <div>
                                                            <strong>
                                                                Age:
                                                            </strong>{" "}
                                                            {
                                                                localSelectedPatient.age
                                                            }{" "}
                                                            years
                                                        </div>
                                                        <div>
                                                            <strong>
                                                                Gender:
                                                            </strong>{" "}
                                                            {
                                                                localSelectedPatient.gender
                                                            }
                                                        </div>
                                                    </div>
                                                </div>

                                                {localConditions.length > 0 ? (
                                                    <div className="space-y-3">
                                                        <div className="flex items-center justify-between">
                                                            <h3 className="font-semibold">
                                                                Problem List (
                                                                {
                                                                    localConditions.length
                                                                }{" "}
                                                                conditions)
                                                            </h3>
                                                            <Badge variant="outline">
                                                                <Activity className="w-3 h-3 mr-1" />
                                                                Active
                                                                Conditions
                                                            </Badge>
                                                        </div>

                                                        <ScrollArea className="h-[400px]">
                                                            <div className="space-y-3">
                                                                {localConditions.map(
                                                                    (
                                                                        problem
                                                                    ) => {
                                                                        const {
                                                                            condition,
                                                                        } =
                                                                            JSON.parse(
                                                                                problem.problem
                                                                            );
                                                                        return (
                                                                            <div
                                                                                key={
                                                                                    problem.id
                                                                                }
                                                                                className="border rounded-lg p-4 bg-white dark:bg-background"
                                                                            >
                                                                                <div className="flex items-start justify-between mb-3">
                                                                                    <div className="flex items-center gap-2">
                                                                                        <Heart className="w-4 h-4 text-red-500" />
                                                                                        <span className="font-medium text-lg">
                                                                                            {
                                                                                                condition.display
                                                                                            }
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="flex flex-wrap gap-2">
                                                                                        <Badge variant="secondary">
                                                                                            NAMASTE:{" "}
                                                                                            {
                                                                                                condition.code
                                                                                            }
                                                                                        </Badge>
                                                                                        {condition.icdCode && (
                                                                                            <Badge className="bg-green-100 text-green-800 border-green-200">
                                                                                                ICD-11:{" "}
                                                                                                {
                                                                                                    condition.icdCode
                                                                                                }
                                                                                            </Badge>
                                                                                        )}
                                                                                    </div>
                                                                                </div>

                                                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                                                    <div>
                                                                                        <span className="font-medium text-gray-600">
                                                                                            NAMASTE
                                                                                            Code:
                                                                                        </span>
                                                                                        <div className="font-mono text-xs bg-gray-100 dark:bg-muted p-2 rounded mt-1">
                                                                                            {
                                                                                                condition.code
                                                                                            }
                                                                                        </div>
                                                                                    </div>

                                                                                    {condition.icdCode && (
                                                                                        <div>
                                                                                            <span className="font-medium text-gray-600">
                                                                                                ICD-11
                                                                                                Code:
                                                                                            </span>
                                                                                            <div className="font-mono text-xs bg-green-100 dark:bg-green-900/20 p-2 rounded mt-1">
                                                                                                {
                                                                                                    condition.icdCode
                                                                                                }
                                                                                            </div>
                                                                                        </div>
                                                                                    )}

                                                                                    <div>
                                                                                        <span className="font-medium text-gray-600">
                                                                                            Source
                                                                                            System:
                                                                                        </span>
                                                                                        <div className="text-xs text-gray-500 mt-1 break-all">
                                                                                            {condition.system ||
                                                                                                "http://namaste-health.org/fhir/CodeSystem/NAMASTE"}
                                                                                        </div>
                                                                                    </div>

                                                                                    {condition.meta && (
                                                                                        <div>
                                                                                            <span className="font-medium text-gray-600">
                                                                                                Last
                                                                                                Updated:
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
                                                                                    <div className="mt-3 flex items-center gap-2">
                                                                                        <Badge className="bg-green-100 text-green-800 border-green-200">
                                                                                            <CheckCircle className="w-3 h-3 mr-1" />
                                                                                            Dual
                                                                                            Coded
                                                                                            (NAMASTE
                                                                                            +
                                                                                            ICD-11)
                                                                                        </Badge>
                                                                                    </div>
                                                                                )}

                                                                                {condition.security &&
                                                                                    condition
                                                                                        .security
                                                                                        .length >
                                                                                        0 && (
                                                                                        <div className="mt-3">
                                                                                            <span className="font-medium text-gray-600 text-sm">
                                                                                                Security
                                                                                                Labels:
                                                                                            </span>
                                                                                            <div className="flex flex-wrap gap-1 mt-1">
                                                                                                {condition.security.map(
                                                                                                    (
                                                                                                        security: any,
                                                                                                        index: number
                                                                                                    ) => (
                                                                                                        <Badge
                                                                                                            key={
                                                                                                                index
                                                                                                            }
                                                                                                            variant="outline"
                                                                                                            className="text-xs"
                                                                                                        >
                                                                                                            {
                                                                                                                security.code
                                                                                                            }
                                                                                                        </Badge>
                                                                                                    )
                                                                                                )}
                                                                                            </div>
                                                                                        </div>
                                                                                    )}
                                                                            </div>
                                                                        );
                                                                    }
                                                                )}
                                                            </div>
                                                        </ScrollArea>
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8">
                                                        <Stethoscope className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                        <p className="text-gray-500 mb-2">
                                                            No conditions found
                                                            for{" "}
                                                            {
                                                                localSelectedPatient.name
                                                            }
                                                        </p>
                                                        <p className="text-sm text-gray-400">
                                                            Add conditions
                                                            through the Problem
                                                            List on the main
                                                            page
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        ) : (
                                            <div className="text-center py-8">
                                                <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                                <p className="text-gray-500 mb-2">
                                                    No patient selected
                                                </p>
                                                <p className="text-sm text-gray-400">
                                                    Please select a patient from
                                                    the dropdown above to view
                                                    their conditions
                                                </p>
                                            </div>
                                        )}
                                    </CardContent>
                                </Card>
                            </TabsContent>

                            {/* <TabsContent value="upload" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Upload className="w-5 h-5" />
                                Upload FHIR Bundle
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-lg font-semibold mb-2">
                                        Upload FHIR Bundle
                                    </h3>
                                    <p className="text-gray-600 mb-4">
                                        Upload a FHIR R4 compliant Bundle JSON
                                        file with dual coding (NAMASTE + ICD-11)
                                    </p>
                                    <input
                                        type="file"
                                        accept=".json"
                                        onChange={handleFileUpload}
                                        disabled={uploading}
                                        className="hidden"
                                        id="bundle-upload"
                                    />
                                    <label htmlFor="bundle-upload">
                                        <Button asChild disabled={uploading}>
                                            <span>
                                                {uploading ? (
                                                    <>
                                                        <Activity className="w-4 h-4 mr-2 animate-spin" />
                                                        Uploading...
                                                    </>
                                                ) : (
                                                    <>
                                                        <Plus className="w-4 h-4 mr-2" />
                                                        Choose File
                                                    </>
                                                )}
                                            </span>
                                        </Button>
                                    </label>
                                </div>

                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <h4 className="font-semibold text-blue-800 mb-2">
                                        Bundle Requirements
                                    </h4>
                                    <ul className="text-sm text-blue-700 space-y-1">
                                        <li>• Must be FHIR R4 compliant</li>
                                        <li>
                                            • Should include Patient, Condition,
                                            and Encounter resources
                                        </li>
                                        <li>
                                            • Conditions should have dual coding
                                            (NAMASTE + ICD-11)
                                        </li>
                                        <li>
                                            • Must include proper resource
                                            references
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent> */}
                        </Tabs>
                    </div>
                </div>

                {/* Fixed sidebar on the right */}
                <AiSidebar open={sidebarOpen} setOpen={setSidebarOpen} />
            </div>
        </div>
    );
}
