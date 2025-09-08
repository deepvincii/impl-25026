"use client";

import { useState, useEffect } from "react";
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
                    `${
                        process.env.NEXT_PUBLIC_API_URL
                    }/fhir/valueset/$expansion?filter=${encodeURIComponent(
                        query
                    )}`
                );
                const data = await res.json();
                console.log(data.expansion.contains);

                // make sure results is always an array
                setResults(data);
            } catch (err) {
                console.error("Search failed", err);
                setResults(null);
            } finally {
                setLoading(false);
            }
        }, 0); // debounce: 500ms

        return () => clearTimeout(delayDebounce);
    }, [query, isApiReady]);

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
                <div className="bg-[#10B981] text-white py-1.5 text-center px-2 text-sm rounded-md">
                    $expansion
                </div>
            </div>

            {/* Results */}
            {query && !selectionMade && (
                <div className="max-h-[200px] overflow-y-scroll bg-white w-100 shadow-lg rounded-2xl p-3 empty:p-0 absolute dark:bg-popover dark:border-border">
                    {/* {loading && <p className="text-gray-500">Loading...</p>} */}
                    {!loading && results && (
                        <ul className="space-y-2">
                            {results.expansion.contains.map((item, i) => (
                                <li
                                    key={i}
                                    className="border rounded-md p-3 bg-gray-50 text-sm text-gray-800 active:bg-[#3B82F6] active:text-white hover:bg-[#3B82F6] hover:text-white cursor-pointer dark:bg-muted dark:border-border dark:text-muted-foreground dark:hover:bg-accent dark:hover:text-accent-foreground dark:active:bg-accent dark:active:text-accent-foreground"
                                    onClick={() => {
                                        setQuery(item.display);
                                        setSelectionMade(true);
                                        translate(item);
                                    }}
                                >
                                    {item.display}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
}
