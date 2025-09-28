"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
    ArrowLeft,
    Search,
    RefreshCw,
    Download,
    Filter,
    Shield,
    Activity,
    Users,
    Database,
    FileText,
    Lock,
    Eye,
} from "lucide-react";
import Link from "next/link";
import AppLayout from "@/components/AppLayout";

interface AuditEntry {
    timestamp: string;
    method: string;
    path: string;
    clientIP: string;
    user: string;
    purposeOfUse: string;
    status: number | null;
    resourceType?: string;
    operation?: string;
    patientId?: string;
    encounterId?: string;
    consentId?: string;
    securityContext?: string;
}

// FHIR-compliant helper functions
const extractResourceType = (path: string): string => {
    if (path.includes("/fhir/ValueSet")) return "ValueSet";
    if (path.includes("/fhir/ConceptMap")) return "ConceptMap";
    if (path.includes("/fhir/bundle")) return "Bundle";
    if (path.includes("/fhir/ai-search")) return "OperationDefinition";
    if (path.includes("/api/patients")) return "Patient";
    if (path.includes("/api/problems")) return "Condition";
    if (path.includes("/upload-csv")) return "Binary";
    return "Unknown";
};

const extractOperation = (method: string, path: string): string => {
    if (method === "GET") return "read";
    if (method === "POST") return "create";
    if (method === "PUT") return "update";
    if (method === "DELETE") return "delete";
    if (path.includes("/$expansion")) return "expand";
    if (path.includes("/$translate")) return "translate";
    if (path.includes("/ai-search")) return "search";
    return "unknown";
};

const extractPatientId = (path: string): string | undefined => {
    const match = path.match(/\/patients\/(\d+)/);
    return match ? match[1] : undefined;
};

const extractEncounterId = (path: string): string | undefined => {
    const match = path.match(/\/encounters\/(\d+)/);
    return match ? match[1] : undefined;
};

export default function AuditLogsPage() {
    const [auditLogs, setAuditLogs] = useState<AuditEntry[]>([]);
    const [filteredLogs, setFilteredLogs] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState<string>("all");
    const [methodFilter, setMethodFilter] = useState<string>("all");
    const [resourceFilter, setResourceFilter] = useState<string>("all");

    useEffect(() => {
        fetchAuditLogs();
    }, []);

    useEffect(() => {
        filterLogs();
    }, [auditLogs, searchTerm, statusFilter, methodFilter, resourceFilter]);

    const fetchAuditLogs = async () => {
        try {
            setLoading(true);
            const response = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/audit-log`
            );
            const text = await response.text();

            // Parse the audit log text into entries
            const lines = text.split("\n").filter((line) => line.trim());
            const logs: AuditEntry[] = lines
                .map((line) => {
                    try {
                        const entry = JSON.parse(line);
                        // Enhance with FHIR-compliant metadata
                        return {
                            ...entry,
                            resourceType: extractResourceType(entry.path),
                            operation: extractOperation(
                                entry.method,
                                entry.path
                            ),
                            patientId: extractPatientId(entry.path),
                            encounterId: extractEncounterId(entry.path),
                            securityContext: entry.purposeOfUse || "TREATMENT",
                        };
                    } catch {
                        return null;
                    }
                })
                .filter(Boolean);

            setAuditLogs(logs);
        } catch (error) {
            console.error("Failed to fetch audit logs:", error);
        } finally {
            setLoading(false);
        }
    };

    const filterLogs = () => {
        let filtered = auditLogs;

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(
                (log) =>
                    log.path.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    log.user.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    log.clientIP
                        .toLowerCase()
                        .includes(searchTerm.toLowerCase())
            );
        }

        // Status filter
        if (statusFilter !== "all") {
            const status = parseInt(statusFilter);
            filtered = filtered.filter((log) => log.status === status);
        }

        // Method filter
        if (methodFilter !== "all") {
            filtered = filtered.filter((log) => log.method === methodFilter);
        }

        // Resource type filter
        if (resourceFilter !== "all") {
            filtered = filtered.filter(
                (log) => log.resourceType === resourceFilter
            );
        }

        setFilteredLogs(filtered);
    };

    const getStatusBadge = (status: number | null) => {
        if (!status)
            return (
                <Badge
                    variant="secondary"
                    className="bg-yellow-100 text-yellow-800"
                >
                    Pending
                </Badge>
            );

        if (status >= 200 && status < 300) {
            return (
                <Badge variant="default" className="bg-green-500 text-white">
                    <Activity className="w-3 h-3 mr-1" />
                    Success
                </Badge>
            );
        } else if (status >= 400 && status < 500) {
            return (
                <Badge variant="destructive" className="bg-red-500 text-white">
                    Client Error
                </Badge>
            );
        } else if (status >= 500) {
            return (
                <Badge variant="destructive" className="bg-red-600 text-white">
                    Server Error
                </Badge>
            );
        }
        return <Badge variant="secondary">{status}</Badge>;
    };

    const getResourceTypeBadge = (resourceType: string) => {
        const colors = {
            Patient: "bg-blue-100 text-blue-800 border-blue-200",
            Condition: "bg-red-100 text-red-800 border-red-200",
            ValueSet: "bg-purple-100 text-purple-800 border-purple-200",
            ConceptMap: "bg-indigo-100 text-indigo-800 border-indigo-200",
            Bundle: "bg-green-100 text-green-800 border-green-200",
            OperationDefinition:
                "bg-orange-100 text-orange-800 border-orange-200",
            Binary: "bg-gray-100 text-gray-800 border-gray-200",
            Unknown: "bg-gray-100 text-gray-600 border-gray-200",
        };
        return (
            <Badge
                className={`${
                    colors[resourceType as keyof typeof colors] ||
                    colors.Unknown
                } border`}
            >
                <Database className="w-3 h-3 mr-1" />
                {resourceType}
            </Badge>
        );
    };

    const getOperationBadge = (operation: string) => {
        const colors = {
            read: "bg-blue-500 text-white",
            create: "bg-green-500 text-white",
            update: "bg-yellow-500 text-white",
            delete: "bg-red-500 text-white",
            expand: "bg-purple-500 text-white",
            translate: "bg-indigo-500 text-white",
            search: "bg-orange-500 text-white",
            unknown: "bg-gray-500 text-white",
        };
        return (
            <Badge
                className={
                    colors[operation as keyof typeof colors] || colors.unknown
                }
            >
                <FileText className="w-3 h-3 mr-1" />
                {operation.toUpperCase()}
            </Badge>
        );
    };

    const getSecurityContextBadge = (context: string) => {
        const colors = {
            TREATMENT: "bg-green-100 text-green-800 border-green-200",
            RESEARCH: "bg-blue-100 text-blue-800 border-blue-200",
            CLI: "bg-gray-100 text-gray-800 border-gray-200",
            unknown: "bg-gray-100 text-gray-600 border-gray-200",
        };
        return (
            <Badge
                className={`${
                    colors[context as keyof typeof colors] || colors.unknown
                } border`}
            >
                <Shield className="w-3 h-3 mr-1" />
                {context}
            </Badge>
        );
    };

    const getMethodBadge = (method: string) => {
        const colors = {
            GET: "bg-blue-500",
            POST: "bg-green-500",
            PUT: "bg-yellow-500",
            DELETE: "bg-red-500",
            PATCH: "bg-purple-500",
        };
        return (
            <Badge
                className={
                    colors[method as keyof typeof colors] || "bg-gray-500"
                }
            >
                {method}
            </Badge>
        );
    };

    const exportLogs = () => {
        const dataStr = JSON.stringify(filteredLogs, null, 2);
        const dataBlob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `audit-logs-${
            new Date().toISOString().split("T")[0]
        }.json`;
        link.click();
        URL.revokeObjectURL(url);
    };

    const uniqueStatuses = [
        ...new Set(auditLogs.map((log) => log.status).filter(Boolean)),
    ].sort();
    const uniqueMethods = [
        ...new Set(auditLogs.map((log) => log.method)),
    ].sort();

    return (
        <AppLayout>
            <div className="max-w-7xl mx-auto p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <Link href="/">
                            <Button variant="outline" size="sm">
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Back
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900 dark:text-foreground">
                                FHIR Audit Trail
                            </h1>
                            <p className="text-gray-600 dark:text-muted-foreground">
                                Healthcare data access monitoring and compliance
                                tracking
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button onClick={fetchAuditLogs} disabled={loading}>
                            <RefreshCw
                                className={`w-4 h-4 mr-2 ${
                                    loading ? "animate-spin" : ""
                                }`}
                            />
                            Refresh
                        </Button>
                        <Button onClick={exportLogs} variant="outline">
                            <Download className="w-4 h-4 mr-2" />
                            Export
                        </Button>
                    </div>
                </div>

                {/* FHIR Compliance Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card className="border-l-4 border-l-blue-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Activity className="w-4 h-4 text-blue-500" />
                                FHIR Operations
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-blue-600">
                                {auditLogs.length}
                            </div>
                            <p className="text-xs text-gray-500">
                                Total API Calls
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-green-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Shield className="w-4 h-4 text-green-500" />
                                Compliance Rate
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-green-600">
                                {auditLogs.length > 0
                                    ? Math.round(
                                          (auditLogs.filter(
                                              (log) =>
                                                  log.status &&
                                                  log.status >= 200 &&
                                                  log.status < 300
                                          ).length /
                                              auditLogs.length) *
                                              100
                                      )
                                    : 0}
                                %
                            </div>
                            <p className="text-xs text-gray-500">
                                Successful Operations
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-purple-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Users className="w-4 h-4 text-purple-500" />
                                Healthcare Providers
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-purple-600">
                                {new Set(auditLogs.map((log) => log.user)).size}
                            </div>
                            <p className="text-xs text-gray-500">
                                Active Users
                            </p>
                        </CardContent>
                    </Card>
                    <Card className="border-l-4 border-l-orange-500">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-sm font-medium flex items-center gap-2">
                                <Database className="w-4 h-4 text-orange-500" />
                                Resource Types
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-2xl font-bold text-orange-600">
                                {
                                    new Set(
                                        auditLogs.map((log) => log.resourceType)
                                    ).size
                                }
                            </div>
                            <p className="text-xs text-gray-500">
                                FHIR Resources
                            </p>
                        </CardContent>
                    </Card>
                </div>

                {/* Filters */}
                <Card className="mb-6">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Filter className="w-5 h-5" />
                            Filters
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Search
                                </label>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <Input
                                        placeholder="Search FHIR operations..."
                                        value={searchTerm}
                                        onChange={(e) =>
                                            setSearchTerm(e.target.value)
                                        }
                                        className="pl-10"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    HTTP Status
                                </label>
                                <select
                                    value={statusFilter}
                                    onChange={(e) =>
                                        setStatusFilter(e.target.value)
                                    }
                                    className="w-full p-2 border rounded-md"
                                >
                                    <option value="all">All Status</option>
                                    {uniqueStatuses.map((status) => (
                                        <option
                                            key={status}
                                            value={status?.toString() || ""}
                                        >
                                            {status}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Operation
                                </label>
                                <select
                                    value={methodFilter}
                                    onChange={(e) =>
                                        setMethodFilter(e.target.value)
                                    }
                                    className="w-full p-2 border rounded-md"
                                >
                                    <option value="all">All Operations</option>
                                    {uniqueMethods.map((method) => (
                                        <option key={method} value={method}>
                                            {method}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="text-sm font-medium mb-2 block">
                                    Resource Type
                                </label>
                                <select
                                    value={resourceFilter}
                                    onChange={(e) =>
                                        setResourceFilter(e.target.value)
                                    }
                                    className="w-full p-2 border rounded-md"
                                >
                                    <option value="all">All Resources</option>
                                    {[
                                        ...new Set(
                                            auditLogs.map(
                                                (log) => log.resourceType
                                            )
                                        ),
                                    ].map((resource) => (
                                        <option key={resource} value={resource}>
                                            {resource}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex items-end">
                                <Button
                                    variant="outline"
                                    onClick={() => {
                                        setSearchTerm("");
                                        setStatusFilter("all");
                                        setMethodFilter("all");
                                        setResourceFilter("all");
                                    }}
                                    className="w-full"
                                >
                                    Clear Filters
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* FHIR Audit Trail */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Eye className="w-5 h-5" />
                            FHIR Audit Trail ({filteredLogs.length})
                        </CardTitle>
                        <p className="text-sm text-gray-600 dark:text-muted-foreground">
                            Comprehensive audit log of all FHIR R4 compliant
                            operations and healthcare data access
                        </p>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[600px]">
                            <div className="space-y-2">
                                {loading ? (
                                    <div className="text-center py-8">
                                        <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-4" />
                                        <p>Loading audit logs...</p>
                                    </div>
                                ) : filteredLogs.length === 0 ? (
                                    <div className="text-center py-8">
                                        <p className="text-gray-500">
                                            No audit logs found
                                        </p>
                                    </div>
                                ) : (
                                    filteredLogs.map((log, index) => (
                                        <div
                                            key={index}
                                            className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-muted transition-colors"
                                        >
                                            <div className="flex items-start justify-between mb-3">
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    {getResourceTypeBadge(
                                                        log.resourceType ||
                                                            "Unknown"
                                                    )}
                                                    {getOperationBadge(
                                                        log.operation ||
                                                            "unknown"
                                                    )}
                                                    {getStatusBadge(log.status)}
                                                    {getSecurityContextBadge(
                                                        log.securityContext ||
                                                            "unknown"
                                                    )}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {new Date(
                                                        log.timestamp
                                                    ).toLocaleString()}
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm mb-3">
                                                <div>
                                                    <span className="font-medium text-gray-700">
                                                        FHIR Endpoint:
                                                    </span>{" "}
                                                    <code className="bg-gray-100 px-1 rounded text-xs">
                                                        {log.path}
                                                    </code>
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-700">
                                                        Healthcare Provider:
                                                    </span>{" "}
                                                    {log.user}
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-700">
                                                        Client IP:
                                                    </span>{" "}
                                                    {log.clientIP}
                                                </div>
                                                <div>
                                                    <span className="font-medium text-gray-700">
                                                        Purpose of Use:
                                                    </span>{" "}
                                                    {log.purposeOfUse}
                                                </div>
                                            </div>

                                            {(log.patientId ||
                                                log.encounterId) && (
                                                <div className="border-t pt-3 mt-3">
                                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                        {log.patientId && (
                                                            <div>
                                                                <span className="font-medium text-blue-700">
                                                                    Patient ID:
                                                                </span>{" "}
                                                                <Badge
                                                                    variant="outline"
                                                                    className="bg-blue-50 text-blue-700 border-blue-200"
                                                                >
                                                                    {
                                                                        log.patientId
                                                                    }
                                                                </Badge>
                                                            </div>
                                                        )}
                                                        {log.encounterId && (
                                                            <div>
                                                                <span className="font-medium text-green-700">
                                                                    Encounter
                                                                    ID:
                                                                </span>{" "}
                                                                <Badge
                                                                    variant="outline"
                                                                    className="bg-green-50 text-green-700 border-green-200"
                                                                >
                                                                    {
                                                                        log.encounterId
                                                                    }
                                                                </Badge>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    ))
                                )}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
        </AppLayout>
    );
}
