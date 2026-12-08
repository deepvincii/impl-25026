"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";

interface Code {
    code: string;
    display: string;
    system?: string;
}

interface ValueSetExpansion {
    expansion: {
        contains: Code[];
    };
}

interface CodeSearchDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSelect: (code: Code) => void;
    system:
        | "https://example.org/fhir/CodeSystem/namaste"
        | "http://id.who.int/icd11/mms";
}

export default function CodeSearchDialog({
    open,
    onOpenChange,
    onSelect,
    system,
}: CodeSearchDialogProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<ValueSetExpansion | null>(null);
    const [loading, setLoading] = useState(false);
    // Inherit global settings from SearchBar via localStorage (SSR-safe)
    const [useOnline, setUseOnline] = useState<boolean>(false);
    const [icdVersion, setIcdVersion] = useState<"icd11" | "icd10">("icd11");
    const [lastLocalFetchAt, setLastLocalFetchAt] = useState<string | null>(null);

    useEffect(() => {
        if (typeof window !== "undefined") {
            const savedMode = window.localStorage.getItem("icdSearchMode");
            setUseOnline(savedMode === "online");
            const savedVer = window.localStorage.getItem("icdVersion");
            if (savedVer === "icd10" || savedVer === "icd11") setIcdVersion(savedVer as any);
            const savedTs = window.localStorage.getItem("icdLocalLastFetchAt");
            if (savedTs) setLastLocalFetchAt(savedTs);
        }
    }, []);

    useEffect(() => {
        if (!query.trim()) {
            setResults(null);
            return;
        }

        const delayDebounce = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/fhir/valueset/$expansion?filter=${encodeURIComponent(query)}&mode=${useOnline ? "online" : "offline"}&icd=${icdVersion}`
                );
                const data = await res.json();
                setResults(data);
                if (!useOnline && typeof window !== "undefined") {
                    const ts = new Date().toISOString();
                    window.localStorage.setItem("icdLocalLastFetchAt", ts);
                    setLastLocalFetchAt(ts);
                }
            } catch (err) {
                console.error("Search failed", err);
                setResults(null);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [query, useOnline, icdVersion]);

    // Revert to showing only the requested system's results for this dialog
    const filteredResults = results?.expansion.contains.filter(
        (item) => item.system === system
    );
    const uniqueResults = filteredResults
        ? Array.from(new Map(filteredResults.map((i) => [i.code, i])).values())
        : null;

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => onOpenChange(false)}
            />
            
            {/* Dialog */}
            <div className="relative bg-white dark:bg-[#0e0e11] rounded-xl shadow-2xl w-full max-w-lg max-h-[85vh] flex flex-col border border-gray-200 dark:border-white/10">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-white/10">
                    <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center">
                            <svg className="w-4 h-4 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Search {system.includes('namaste') ? 'NAMASTE' : 'ICD'} Codes
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Find and select medical codes
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={() => onOpenChange(false)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Search Input */}
                <div className="p-6 border-b border-gray-200 dark:border-white/10">
                    <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                            </svg>
                        </div>
                        <input
                            type="text"
                            placeholder="Search for medical codes..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="w-full pl-10 pr-4 py-3 border border-gray-300 dark:border-white/10 rounded-lg bg-white dark:bg-white/[0.03] text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-transparent transition-all duration-200"
                            autoFocus
                        />
                    </div>
                    
                    {/* Search Mode Indicator */}
                    <div className="mt-3 flex items-center space-x-4 text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-1">
                            <div className={`w-2 h-2 rounded-full ${useOnline ? 'bg-green-500' : 'bg-blue-500'}`}></div>
                            <span>{useOnline ? 'Online' : 'Offline'} Mode</span>
                        </div>
                        <div className="flex items-center space-x-1">
                            <Badge variant="outline" className="text-xs">
                                {icdVersion.toUpperCase()}
                            </Badge>
                        </div>
                        {lastLocalFetchAt && (
                            <div className="text-xs text-gray-400">
                                Last sync: {new Date(lastLocalFetchAt).toLocaleTimeString()}
                            </div>
                        )}
                    </div>
                </div>

                {/* Results */}
                <div className="flex-1 overflow-y-auto">
                    {loading && (
                        <div className="flex items-center justify-center p-8">
                            <div className="flex items-center space-x-3">
                                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                                <span className="text-sm text-gray-500 dark:text-gray-400">Searching...</span>
                            </div>
                        </div>
                    )}
                    
                    {!loading && !uniqueResults && query && (
                        <div className="flex flex-col items-center justify-center p-8 text-center">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-white/[0.03] rounded-full flex items-center justify-center mb-4">
                                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.29-1.009-5.824-2.57" />
                                </svg>
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No results found</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Try searching with different keywords or check your search mode.
                            </p>
                        </div>
                    )}
                    
                    {uniqueResults && uniqueResults.length > 0 && (
                        <div className="p-4">
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Found {uniqueResults.length} result{uniqueResults.length !== 1 ? 's' : ''}
                                </h3>
                                <Badge variant="secondary" className="text-xs">
                                    {system.includes('namaste') ? 'NAMASTE' : 'ICD-11'}
                                </Badge>
                            </div>
                            <div className="space-y-2">
                                {uniqueResults.map((item, index) => (
                                    <button
                                key={`${item.system || ""}-${item.code}`}
                                        onClick={() => {
                                    onSelect(item);
                                    onOpenChange(false);
                                }}
                                        className="w-full text-left p-4 rounded-lg border border-gray-200 dark:border-white/10 hover:bg-blue-50 dark:hover:bg-white/[0.05] hover:border-blue-300 dark:hover:border-white/20 text-gray-900 dark:text-white transition-all duration-200 group"
                            >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium text-gray-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                                {item.display}
                                                </div>
                                                <div className="mt-1 flex items-center space-x-2">
                                                    <code className="text-sm font-mono bg-gray-100 dark:bg-white/[0.03] px-2 py-1 rounded text-gray-600 dark:text-gray-400">
                                                        {item.code}
                                                    </code>
                                                    <Badge variant="outline" className="text-xs">
                                                        {item.system?.includes('namaste') ? 'NAMASTE' : 'ICD-11'}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="ml-3 flex-shrink-0">
                                                <svg className="w-5 h-5 text-gray-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                                </svg>
                                            </div>
                                        </div>
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/[0.03]/50 rounded-b-xl">
                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                        <div className="flex items-center space-x-4">
                            <span>Press <kbd className="px-1 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-xs">Esc</kbd> to close</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span>Ready</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
