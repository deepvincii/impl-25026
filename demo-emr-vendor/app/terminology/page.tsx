"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    Database,
    Download,
    Search,
    Shield,
    CheckCircle,
    AlertCircle,
    Globe,
    FileText,
    ArrowLeft,
    RefreshCw,
    Info,
} from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/AppLayout";

interface TerminologyStats {
    namasteCodes: number;
    whoTerminologies: number;
    icd11Mappings: number;
    complianceScore: number;
}

interface CodeSystemInfo {
    id: string;
    name: string;
    version: string;
    status: string;
    lastUpdated: string;
    compliance: string[];
}

export default function TerminologyPage() {
    const [stats, setStats] = useState<TerminologyStats>({
        namasteCodes: 0,
        whoTerminologies: 0,
        icd11Mappings: 0,
        complianceScore: 0,
    });
    const [codeSystems, setCodeSystems] = useState<CodeSystemInfo[]>([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [selectedSystem, setSelectedSystem] = useState<string>("namaste");

    useEffect(() => {
        fetchTerminologyData();
    }, []);

    const fetchTerminologyData = async () => {
        setLoading(true);
        try {
            // Simulate API calls for terminology data
            const response = await fetch("/api/terminology/stats");
            if (response.ok) {
                const data = await response.json();
                setStats(data);
            } else {
                // Mock data for demonstration
                setStats({
                    namasteCodes: 150,
                    whoTerminologies: 529,
                    icd11Mappings: 196,
                    complianceScore: 98,
                });
            }

            // Mock code systems data
            setCodeSystems([
                {
                    id: "namaste-codesystem",
                    name: "NAMASTE CodeSystem",
                    version: "1.0.0",
                    status: "active",
                    lastUpdated: new Date().toISOString(),
                    compliance: ["FHIR R4", "SNOMED-CT", "LOINC"],
                },
                {
                    id: "who-ayurveda",
                    name: "WHO International Terminologies of Ayurveda",
                    version: "2.1.0",
                    status: "active",
                    lastUpdated: new Date().toISOString(),
                    compliance: ["FHIR R4", "WHO Standards"],
                },
                {
                    id: "icd11-tm2",
                    name: "ICD-11 Traditional Medicine Module 2",
                    version: "2024.1",
                    status: "active",
                    lastUpdated: new Date().toISOString(),
                    compliance: ["FHIR R4", "ICD-11", "WHO Standards"],
                },
                {
                    id: "icd11-biomedicine",
                    name: "ICD-11 Biomedicine",
                    version: "2024.1",
                    status: "active",
                    lastUpdated: new Date().toISOString(),
                    compliance: ["FHIR R4", "ICD-11", "WHO Standards"],
                },
            ]);
        } catch (error) {
            console.error("Error fetching terminology data:", error);
        } finally {
            setLoading(false);
        }
    };

    const getComplianceBadge = (compliance: string[]) => {
        return compliance.map((item) => (
            <Badge
                key={item}
                variant="outline"
                className="bg-green-50 text-green-700 border-green-200"
            >
                <CheckCircle className="w-3 h-3 mr-1" />
                {item}
            </Badge>
        ));
    };

    const getStatusBadge = (status: string) => {
        if (status === "active") {
            return (
                <Badge className="bg-green-100 text-green-800 border-green-200">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Active
                </Badge>
            );
        }
        return (
            <Badge variant="secondary">
                <AlertCircle className="w-3 h-3 mr-1" />
                {status}
            </Badge>
        );
    };

    const filteredCodeSystems = codeSystems.filter((system) =>
        system.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <AppLayout>
            <div className="container mx-auto p-4 md:p-8">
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
                        Terminology Management
                    </h1>
                    <p className="text-gray-600 dark:text-muted-foreground">
                        NAMASTE, WHO International Terminologies & ICD-11
                        Integration
                    </p>
                </div>
            </div>

            {/* Terminology Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-blue-600">
                                    {stats.namasteCodes.toLocaleString()}
                                </div>
                                <p className="text-xs text-gray-500">
                                    NAMASTE Codes
                                </p>
                            </div>
                            <Database className="w-8 h-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-purple-600">
                                    {stats.whoTerminologies}
                                </div>
                                <p className="text-xs text-gray-500">
                                    WHO Terminologies
                                </p>
                            </div>
                            <Globe className="w-8 h-8 text-purple-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-green-600">
                                    {stats.icd11Mappings}
                                </div>
                                <p className="text-xs text-gray-500">
                                    ICD-11 Mappings
                                </p>
                            </div>
                            <FileText className="w-8 h-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-2xl font-bold text-orange-600">
                                    {stats.complianceScore}%
                                </div>
                                <p className="text-xs text-gray-500">
                                    Compliance Score
                                </p>
                            </div>
                            <Shield className="w-8 h-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content */}
            <Tabs value={selectedSystem} onValueChange={setSelectedSystem}>
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="namaste">NAMASTE</TabsTrigger>
                    <TabsTrigger value="who">WHO Terminologies</TabsTrigger>
                    <TabsTrigger value="icd11">ICD-11 Integration</TabsTrigger>
                    <TabsTrigger value="compliance">Compliance</TabsTrigger>
                </TabsList>

                <TabsContent value="namaste" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Database className="w-5 h-5" />
                                NAMASTE CodeSystem
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-4 mb-4">
                                <div className="relative flex-1">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <Input
                                        placeholder="Search NAMASTE codes..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                        className="pl-10"
                                    />
                                </div>
                                <Button variant="outline" size="sm">
                                    <Download className="w-4 h-4 mr-2" />
                                    Export
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={fetchTerminologyData}
                                >
                                    <RefreshCw className="w-4 h-4 mr-2" />
                                    Refresh
                                </Button>
                            </div>

                            <div className="space-y-2">
                                {filteredCodeSystems
                                    .filter((system) =>
                                        system.name.includes("NAMASTE")
                                    )
                                    .map((system) => (
                                        <div
                                            key={system.id}
                                            className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-muted transition-colors"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div>
                                                    <h3 className="font-semibold">
                                                        {system.name}
                                                    </h3>
                                                    <p className="text-sm text-gray-600">
                                                        Version {system.version}
                                                    </p>
                                                </div>
                                                {getStatusBadge(system.status)}
                                            </div>
                                            <div className="flex items-center gap-2 mb-2">
                                                {getComplianceBadge(
                                                    system.compliance
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500">
                                                Last updated:{" "}
                                                {new Date(
                                                    system.lastUpdated
                                                ).toLocaleString()}
                                            </p>
                                        </div>
                                    ))}
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="who" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Globe className="w-5 h-5" />
                                WHO International Terminologies
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Info className="w-4 h-4 text-blue-600" />
                                        <h3 className="font-semibold text-blue-800">
                                            WHO Standardised International
                                            Terminologies
                                        </h3>
                                    </div>
                                    <p className="text-sm text-blue-700">
                                        Integrated terminologies for Ayurveda,
                                        Siddha, and Unani systems, providing
                                        standardized clinical documentation
                                        capabilities.
                                    </p>
                                </div>

                                <div className="space-y-2">
                                    {filteredCodeSystems
                                        .filter((system) =>
                                            system.name.includes("WHO")
                                        )
                                        .map((system) => (
                                            <div
                                                key={system.id}
                                                className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-muted transition-colors"
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3 className="font-semibold">
                                                            {system.name}
                                                        </h3>
                                                        <p className="text-sm text-gray-600">
                                                            Version{" "}
                                                            {system.version}
                                                        </p>
                                                    </div>
                                                    {getStatusBadge(
                                                        system.status
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    {getComplianceBadge(
                                                        system.compliance
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500">
                                                    Last updated:{" "}
                                                    {new Date(
                                                        system.lastUpdated
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="icd11" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="w-5 h-5" />
                                ICD-11 Integration
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                        <h3 className="font-semibold text-green-800 mb-2">
                                            Traditional Medicine Module 2 (TM2)
                                        </h3>
                                        <p className="text-sm text-green-700 mb-2">
                                            529 disorder categories and 196
                                            pattern codes integrated into the
                                            global ICD framework.
                                        </p>
                                        <Badge className="bg-green-100 text-green-800">
                                            Active Sync
                                        </Badge>
                                    </div>

                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                        <h3 className="font-semibold text-blue-800 mb-2">
                                            ICD-11 Biomedicine
                                        </h3>
                                        <p className="text-sm text-blue-700 mb-2">
                                            Full biomedical terminology for
                                            comprehensive clinical coding and
                                            insurance claims.
                                        </p>
                                        <Badge className="bg-blue-100 text-blue-800">
                                            Active Sync
                                        </Badge>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    {filteredCodeSystems
                                        .filter((system) =>
                                            system.name.includes("ICD-11")
                                        )
                                        .map((system) => (
                                            <div
                                                key={system.id}
                                                className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-muted transition-colors"
                                            >
                                                <div className="flex items-start justify-between mb-3">
                                                    <div>
                                                        <h3 className="font-semibold">
                                                            {system.name}
                                                        </h3>
                                                        <p className="text-sm text-gray-600">
                                                            Version{" "}
                                                            {system.version}
                                                        </p>
                                                    </div>
                                                    {getStatusBadge(
                                                        system.status
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    {getComplianceBadge(
                                                        system.compliance
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500">
                                                    Last updated:{" "}
                                                    {new Date(
                                                        system.lastUpdated
                                                    ).toLocaleString()}
                                                </p>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <TabsContent value="compliance" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Shield className="w-5 h-5" />
                                India's 2016 EHR Standards Compliance
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-3">
                                        <h3 className="font-semibold text-gray-800">
                                            Technical Standards
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    FHIR R4 APIs
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    SNOMED CT Semantics
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    LOINC Semantics
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    ISO 22600 Access Control
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="space-y-3">
                                        <h3 className="font-semibold text-gray-800">
                                            Security & Authentication
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    ABHA-linked OAuth 2.0
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    Robust Audit Trails
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    Consent Management
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <CheckCircle className="w-4 h-4 text-green-600" />
                                                <span className="text-sm">
                                                    Version Tracking
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                    <div className="flex items-center gap-2 mb-2">
                                        <Shield className="w-5 h-5 text-green-600" />
                                        <h3 className="font-semibold text-green-800">
                                            Overall Compliance Score:{" "}
                                            {stats.complianceScore}%
                                        </h3>
                                    </div>
                                    <p className="text-sm text-green-700">
                                        All systems are fully compliant with
                                        India's 2016 EHR Standards, ensuring
                                        interoperability and regulatory
                                        compliance for healthcare data
                                        management.
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
            </div>
        </AppLayout>
    );
}
