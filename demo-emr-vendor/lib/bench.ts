/**
 * Data layer for the home "bench": one query fans out to name search
 * ($expand) and meaning search (/fhir/ai-search); the focused row is
 * resolved into a NAMASTE ⇄ ICD pair via $translate (or the AI fallback).
 */

export const API = process.env.NEXT_PUBLIC_API_URL;

export const SYSTEMS = {
    namaste: "https://example.org/fhir/CodeSystem/namaste",
    icd11: "http://id.who.int/icd11/mms",
    icd10: "http://hl7.org/fhir/sid/icd-10",
} as const;

export type Sys = keyof typeof SYSTEMS;

export interface Concept {
    code: string;
    display: string;
    system: string;
    definition?: string;
}

export type Group = "name" | "meaning" | "try" | "recent";

export interface Candidate {
    key: string;
    group: Group;
    sys: Sys;
    concept: Concept;
    /** cosine similarity from the embedding model, meaning rows only */
    similarity?: number;
    /** pair already known from the AI result (NAMASTE → ICD-11) */
    pair?: Concept | null;
    /** for try/recent rows: the query they run */
    query?: string;
}

export type MapState = "equivalent" | "broader" | "suggested" | "none" | "manual";

export interface Resolution {
    state: MapState;
    source: Sys;
    namaste: Concept | null;
    icd: Concept | null;
    equivalence?: string;
    /** similarity behind a meaning match or a model suggestion */
    similarity?: number;
    via?: "meaning";
    note?: string;
}

export interface TrayItem {
    id: string;
    namaste: Concept;
    icd: Concept;
    state: MapState;
    at: number;
}

export function sysOf(system?: string): Sys {
    if (system === SYSTEMS.namaste) return "namaste";
    if (system === SYSTEMS.icd10) return "icd10";
    return "icd11";
}

export const keyOf = (c: Concept) => `${sysOf(c.system)}:${c.code}`;

interface AiResult {
    confidence: number;
    mappingType?: string;
    NamasteCode: string;
    DisplayName: string;
    Definition?: string;
    MappedICD11Code?: string;
    MappedICD11Display?: string;
}

export async function searchByName(q: string, opts: { online: boolean; icd: "icd11" | "icd10" }, signal?: AbortSignal) {
    const res = await fetch(
        `${API}/fhir/valueset/$expansion?filter=${encodeURIComponent(q)}&mode=${opts.online ? "online" : "offline"}&icd=${opts.icd}`,
        { signal }
    );
    if (!res.ok) throw new Error(`expand ${res.status}`);
    const data = await res.json();
    const contains: Concept[] = data?.expansion?.contains ?? [];
    return contains.map<Candidate>((c) => ({
        key: keyOf(c),
        group: "name",
        sys: sysOf(c.system),
        concept: { ...c, system: c.system || SYSTEMS.icd11 },
    }));
}

async function aiSearch(message: string, topK: number, signal?: AbortSignal): Promise<AiResult[]> {
    const res = await fetch(`${API}/fhir/ai-search`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, topK }),
        signal,
    });
    if (!res.ok) throw new Error(`ai ${res.status}`);
    const data = await res.json();
    return Array.isArray(data?.results) ? data.results : [];
}

/** Below this the small model is guessing; such rows are not shown. */
export const MIN_SIMILARITY = 0.3;

export async function searchByMeaning(q: string, signal?: AbortSignal) {
    const results = await aiSearch(q, 6, signal);
    return results
        .filter((r) => r.confidence >= MIN_SIMILARITY)
        .map<Candidate>((r) => {
            const concept: Concept = {
                code: r.NamasteCode,
                display: r.DisplayName,
                system: SYSTEMS.namaste,
                definition: r.Definition,
            };
            return {
                key: keyOf(concept),
                group: "meaning",
                sys: "namaste",
                concept,
                similarity: r.confidence,
                pair: r.MappedICD11Code
                    ? { code: r.MappedICD11Code, display: r.MappedICD11Display || r.MappedICD11Code, system: SYSTEMS.icd11 }
                    : null,
            };
        });
}

async function translate(code: string, from: "namaste" | "icd11") {
    const NAM = "http://namaste-health.org/fhir/ValueSet/NAMASTE";
    const ICD = "http://hl7.org/fhir/sid/icd-11";
    const res = await fetch(`${API}/fhir/ConceptMap/$translate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: from === "namaste" ? NAM : ICD, target: from === "namaste" ? ICD : NAM, code }),
    });
    if (!res.ok) throw new Error(`translate ${res.status}`);
    const data = await res.json();
    const ok = data?.parameter?.find((p: { name: string }) => p.name === "result")?.valueBoolean;
    if (!ok) return null;
    const first = data.parameter.find((p: { name: string }) => p.name === "match")?.part?.[0]?.part ?? [];
    const coding = first.find((p: { name: string }) => p.name === "concept")?.valueCoding;
    const equivalence = first.find((p: { name: string }) => p.name === "equivalence")?.valueCode || "equivalent";
    if (!coding) return null;
    return { coding: coding as Concept, equivalence: equivalence as string };
}

function stateFor(equivalence: string): MapState {
    return equivalence === "equivalent" || equivalence === "equal" ? "equivalent" : "broader";
}

export async function resolve(c: Candidate, engineReady: boolean): Promise<Resolution> {
    // Meaning rows already carry their mapping from the NAMASTE table.
    if (c.group === "meaning") {
        return {
            state: c.pair ? "equivalent" : "none",
            source: "namaste",
            namaste: c.concept,
            icd: c.pair ?? null,
            equivalence: c.pair ? "equivalent" : undefined,
            similarity: c.similarity,
            via: "meaning",
        };
    }

    if (c.sys === "namaste") {
        const t = await translate(c.concept.code, "namaste");
        if (!t) return { state: "none", source: "namaste", namaste: c.concept, icd: null };
        return {
            state: stateFor(t.equivalence),
            source: "namaste",
            namaste: c.concept,
            icd: { ...t.coding, system: SYSTEMS.icd11 },
            equivalence: t.equivalence,
        };
    }

    // ICD-11: look for an official reverse mapping first. ICD-10 has none.
    if (c.sys === "icd11") {
        const t = await translate(c.concept.code, "icd11");
        if (t) {
            return {
                state: stateFor(t.equivalence),
                source: "icd11",
                namaste: { ...t.coding, system: SYSTEMS.namaste },
                icd: c.concept,
                equivalence: t.equivalence,
            };
        }
    }

    if (!engineReady) {
        return { state: "none", source: c.sys, namaste: null, icd: c.concept, note: "Model suggestions resume when the engine is ready" };
    }
    const [top] = await aiSearch(c.concept.display || c.concept.code, 1);
    if (!top || top.confidence < MIN_SIMILARITY) {
        return { state: "none", source: c.sys, namaste: null, icd: c.concept };
    }
    return {
        state: "suggested",
        source: c.sys,
        namaste: { code: top.NamasteCode, display: top.DisplayName, system: SYSTEMS.namaste, definition: top.Definition },
        icd: c.concept,
        similarity: top.confidence,
    };
}

export function toCodeableConcept(namaste: Concept, icd: Concept, state: MapState) {
    return {
        coding: [namaste, icd].map((c) => ({ system: c.system, code: c.code, display: c.display })),
        text: namaste.display,
        ...(state === "suggested" || state === "manual"
            ? { extension: [{ url: "urn:namastesetu:mapping-basis", valueCode: state === "suggested" ? "model-suggestion" : "manual" }] }
            : {}),
    };
}

export const TRY: Candidate[] = ["amavata", "knee pain", "FA20", "burning after meals"].map((q) => ({
    key: `try:${q}`,
    group: "try",
    sys: "namaste",
    query: q,
    concept: { code: "", display: q, system: "" },
}));
