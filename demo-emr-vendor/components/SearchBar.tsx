"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Cloud, HardDrive, Clock, BookA } from "lucide-react";
import SearchIcon from "@/components/icons/SearchIcon";
import { useTranslation } from "@/app/context/TranslationContext";

interface ValueSetExpansion {
    expansion: {
        contains: {
            code: string;
            display: string;
            system?: string;
        }[];
    };
}

export default function SearchBar() {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<ValueSetExpansion | null>(null);
    const [loading, setLoading] = useState(false);
    const [selectionMade, setSelectionMade] = useState(false);
    const { translate } = useTranslation();

    const [isApiReady, setIsApiReady] = useState(false);
    const [useOnline, setUseOnline] = useState<boolean>(false);
    const [lastLocalFetchAt, setLastLocalFetchAt] = useState<string | null>(null);
    const [icdVersion, setIcdVersion] = useState<"icd11" | "icd10">("icd11");

    useEffect(() => {
        if (typeof window !== "undefined") {
            const saved = window.localStorage.getItem("icdSearchMode");
            setUseOnline(saved === "online");
            const savedTs = window.localStorage.getItem("icdLocalLastFetchAt");
            if (savedTs) setLastLocalFetchAt(savedTs);
            const savedVer = window.localStorage.getItem("icdVersion");
            if (savedVer === "icd10" || savedVer === "icd11") setIcdVersion(savedVer as any);
        }
    }, []);

    useEffect(() => {
        if (typeof window !== "undefined") {
            window.localStorage.setItem("icdSearchMode", useOnline ? "online" : "offline");
        }
    }, [useOnline]);

    useEffect(() => {
        if (typeof window !== "undefined") {
            window.localStorage.setItem("icdVersion", icdVersion);
        }
    }, [icdVersion]);

    useEffect(() => {
        const checkApiStatus = async () => {
            try {
                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/status`
                );
                const data = await res.json();
                if (data.isReady) {
                    setIsApiReady(true);
                } else {
                    setTimeout(checkApiStatus, 7000);
                }
            } catch (error) {
                console.error("Error checking API status:", error);
                setTimeout(checkApiStatus, 7000);
            }
        };

        checkApiStatus();
    }, []);

    useEffect(() => {
        if (!query.trim() || !isApiReady) {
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
                console.log(data.expansion.contains);

                // make sure results is always an array
                setResults(data);
                if (!useOnline && typeof window !== "undefined") {
                    const existingTs = window.localStorage.getItem("icdLocalLastFetchAt");
                    if (!existingTs) {
                        const ts = new Date().toISOString();
                        window.localStorage.setItem("icdLocalLastFetchAt", ts);
                        setLastLocalFetchAt(ts);
                    }
                }
            } catch (err) {
                console.error("Search failed", err);
                setResults(null);
            } finally {
                setLoading(false);
            }
        }, 0); // debounce: 500ms

        return () => clearTimeout(delayDebounce);
    }, [query, isApiReady, useOnline, icdVersion]);

    return (
        <div className="relative w-full mt-6">
            {/* Search input */}
            <div className="flex border justify-center items-center rounded-lg px-3 py-3 gap-2 dark:bg-input dark:border-border">
                <SearchIcon />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setSelectionMade(false);
                    }}
                    placeholder={
                        isApiReady
                            ? "Search diagnosis (NAMASTE or ICD-11 codes)..."
                            : "AI Service is initializing..."
                    }
                    className="w-full outline-none dark:text-foreground"
                    disabled={!isApiReady}
                />
                {/* Right side kept minimalist to focus on input */}
                <div className="bg-[#10B981] text-white py-1.5 text-center px-2 text-sm rounded-md">
                    $expansion
                </div>
            </div>
            {/* Controls toolbar below the input for clearer visibility */}
            <Card className="mt-2 shadow-none">
                <CardContent className="py-2 px-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {/* ICD Version selector - segmented pills */}
                        <div className="hidden sm:flex items-center gap-1 rounded-full border p-0.5">
                            <button
                                type="button"
                                onClick={() => setIcdVersion("icd11")}
                                className={`px-2.5 py-1 text-xs rounded-full transition-colors ${icdVersion === "icd11" ? "bg-purple-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
                                aria-pressed={icdVersion === "icd11"}
                            >
                                ICD-11
                            </button>
                            <button
                                type="button"
                                onClick={() => setIcdVersion("icd10")}
                                className={`px-2.5 py-1 text-xs rounded-full transition-colors ${icdVersion === "icd10" ? "bg-purple-600 text-white" : "text-foreground/70 hover:bg-muted"}`}
                                aria-pressed={icdVersion === "icd10"}
                            >
                                ICD-10
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <Switch id="icd-mode" checked={useOnline} onCheckedChange={setUseOnline} aria-label="Toggle ICD source mode" />
                            <Label htmlFor="icd-mode" className={`text-xs flex items-center gap-1 ${useOnline ? "text-emerald-600" : ""}`}>
                                {useOnline ? (
                                    <>
                                        <Cloud className="h-3.5 w-3.5" /> Source: Online
                                    </>
                                ) : (
                                    <>
                                        <HardDrive className="h-3.5 w-3.5" /> Source: Offline
                                    </>
                                )}
                            </Label>
                        </div>
                    </div>
                    <div className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {useOnline ? (
                            <span>Using live catalog</span>
                        ) : lastLocalFetchAt ? (
                            <span>Last local fetch: {new Date(lastLocalFetchAt).toLocaleString()}</span>
                        ) : (
                            <span>No local fetch yet</span>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Results */}
            {query && !selectionMade && (
                <div className="max-h-[320px] overflow-y-auto bg-white w-100 shadow-md rounded-2xl p-3 empty:p-0 absolute mt-2 dark:bg-popover dark:border-border">
                    {!loading && results && (
                        <ul className="space-y-2">
                            {results.expansion.contains.map((item, i) => {
                                const isICD11 = item.system === "http://id.who.int/icd11/mms";
                                const isICD10 = item.system === "http://hl7.org/fhir/sid/icd-10";
                                return (
                                    <li
                                        key={`${item.system || ""}-${item.code}-${i}`}
                                        className="border rounded-md p-3 bg-gray-50 text-sm text-gray-800 hover:bg-[#EEF2FF] cursor-pointer dark:bg-muted dark:border-border dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-accent-foreground"
                                        onClick={() => {
                                            setQuery(item.display);
                                            setSelectionMade(true);
                                            translate(item);
                                        }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="font-medium leading-tight pr-3">{item.display}</div>
                                            <div className="flex items-center gap-2">
                                                <Badge className={`${
                                                    isICD11
                                                        ? "bg-purple-600 text-white hover:bg-purple-600/90"
                                                        : isICD10
                                                            ? "bg-indigo-600 text-white hover:bg-indigo-600/90"
                                                            : "bg-sky-600 text-white hover:bg-sky-600/90"
                                                } transition-colors duration-150`}>
                                                    {isICD11 ? "ICD-11" : isICD10 ? "ICD-10" : "NAMASTE"}
                                                </Badge>
                                                {item.code && (
                                                    <span className="font-mono text-[11px] text-gray-600 dark:text-gray-400">{item.code}</span>
                                                )}
                                            </div>
                                        </div>
                                        {item.system === "https://example.org/fhir/CodeSystem/namaste" && (item as any).definition && (
                                            <div className="mt-1 text-xs text-gray-600 dark:text-gray-400 line-clamp-2">{(item as any).definition}</div>
                                        )}
                                    </li>
                                );
                            })}
                        </ul>
                    )}
                    {loading && (
                        <div className="py-6 text-center text-sm text-muted-foreground">Searching…</div>
                    )}
                </div>
            )}
        </div>
    );
}
