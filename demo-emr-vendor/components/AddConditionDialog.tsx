import { useState, useEffect } from "react";
import { VisuallyHidden } from "./ui/visually-hidden";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useProblemList } from "@/app/context/ProblemListContext";
import {
    CommandDialog,
    CommandInput,
    CommandList,
    CommandGroup,
    CommandItem,
    CommandEmpty,
} from "./ui/command";
import { DialogTitle } from "./ui/dialog";
// import {} from "./ui/command";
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

interface Consent {
    resourceType: "Consent";
    scope: {
        coding: {
            system: string;
            code: string;
        }[];
    };
    purpose: {
        system: string;
        code: string;
    }[];
    provision: {
        period: {
            start: string;
            end: string;
        };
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
    const [selectedCondition, setSelectedCondition] = useState<Code | null>(
        null
    );
    const [purposeOfUse, setPurposeOfUse] = useState("");
    const [scope, setScope] = useState("");
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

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

    const handleSave = () => {
        if (selectedCondition) {
            const consent: Consent = {
                resourceType: "Consent",
                scope: {
                    coding: [
                        {
                            system: "http://terminology.hl7.org/CodeSystem/consentscope",
                            code: scope,
                        },
                    ],
                },
                purpose: [
                    {
                        system: "http://terminology.hl7.org/CodeSystem/v3-ActReason",
                        code: purposeOfUse,
                    },
                ],
                provision: {
                    period: {
                        start: startDate,
                        end: endDate,
                    },
                },
            };

            addCondition(selectedCondition, consent);
            setTimeout(() => {
                onOpenChange(false);
            }, 0);
        }
    };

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
                                    setSelectedCondition(item);
                                    setQuery("");
                                    setResults(null);
                                }}
                            >
                                {item.display}
                            </CommandItem>
                        ))}
                    </CommandGroup>
                )}
            </CommandList>
            {selectedCondition && (
                <div className="p-4 space-y-4">
                    <h3 className="font-bold">
                        Consent Information for {selectedCondition.display}
                    </h3>
                    <div>
                        <Label htmlFor="purposeOfUse">Purpose of Use</Label>
                        <Input
                            id="purposeOfUse"
                            value={purposeOfUse}
                            onChange={(e) => setPurposeOfUse(e.target.value)}
                        />
                    </div>
                    <div>
                        <Label htmlFor="scope">Scope</Label>
                        <Input
                            id="scope"
                            value={scope}
                            onChange={(e) => setScope(e.target.value)}
                        />
                    </div>
                    <div>
                        <Label htmlFor="startDate">Start Date</Label>
                        <Input
                            id="startDate"
                            type="date"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                        />
                    </div>
                    <div>
                        <Label htmlFor="endDate">End Date</Label>
                        <Input
                            id="endDate"
                            type="date"
                            value={endDate}
                            onChange={(e) => setEndDate(e.target.value)}
                        />
                    </div>
                    <Button onClick={handleSave}>Save</Button>
                </div>
            )}
        </CommandDialog>
    );
}
