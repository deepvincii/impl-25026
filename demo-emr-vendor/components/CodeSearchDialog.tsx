"use client";

import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import {
    CommandDialog,
    CommandInput,
    CommandList,
    CommandEmpty,
    CommandGroup,
    CommandItem,
} from "@/components/ui/command";
import { DialogTitle } from "@/components/ui/dialog";
import { VisuallyHidden } from "@/components/ui/visually-hidden";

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

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <VisuallyHidden>
                <DialogTitle>Search Code</DialogTitle>
            </VisuallyHidden>
            <CommandInput
                placeholder="Type a command or search..."
                value={query}
                onValueChange={setQuery}
            />
            <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {loading && <div className="p-4 text-sm">Loading...</div>}
                {uniqueResults && (
                    <CommandGroup heading="Results">
                        {uniqueResults.map((item) => (
                            <CommandItem
                                key={`${item.system || ""}-${item.code}`}
                                onSelect={() => {
                                    onSelect(item);
                                    onOpenChange(false);
                                }}
                            >
                                {item.display}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
            </CommandList>
        </CommandDialog>
    );
}
