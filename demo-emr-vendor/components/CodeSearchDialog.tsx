"use client";

import { useState, useEffect } from "react";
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

    useEffect(() => {
        if (!query.trim()) {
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
                setResults(data);
            } catch (err) {
                console.error("Search failed", err);
                setResults(null);
            } finally {
                setLoading(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [query]);

    const filteredResults = results?.expansion.contains.filter(
        (item) => item.system === system
    );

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
                {filteredResults && (
                    <CommandGroup heading="Results">
                        {filteredResults.map((item) => (
                            <CommandItem
                                key={item.code}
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
