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
import { useProblemList } from "@/app/context/ProblemListContext";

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

interface AddConditionDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function AddConditionDialog({
    open,
    onOpenChange,
}: AddConditionDialogProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<ValueSetExpansion | null>(null);
    const [loading, setLoading] = useState(false);
    const { addCondition } = useProblemList();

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

    return (
        <CommandDialog open={open} onOpenChange={onOpenChange}>
            <VisuallyHidden>
                <DialogTitle>Add Condition</DialogTitle>
            </VisuallyHidden>
            <CommandInput
                placeholder="Search for a condition..."
                value={query}
                onValueChange={setQuery}
            />
            <CommandList>
                <CommandEmpty>No results found.</CommandEmpty>
                {loading && <div className="p-4 text-sm">Loading...</div>}
                {results && results.expansion && (
                    <CommandGroup heading="Results">
                        {results.expansion.contains.map((item) => (
                            <CommandItem
                                key={item.code}
                                onSelect={() => {
                                    addCondition(item);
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
