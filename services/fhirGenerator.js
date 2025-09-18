function generateNamasteCodeSystem(dataRows) {
    const concepts = dataRows.map((row) => ({
        code: row.NamasteCode,
        display: row.DisplayName,
        definition: row.Definition,
    }));

    const codeSystem = {
        resourceType: "CodeSystem",
        id: "namaste",
        url: "https://example.org/fhir/CodeSystem/namaste",
        version: "1.0.0",
        name: "NAMASTE",
        title: "National AYUSH Morbidity & Standardized Terminologies Electronic",
        status: "active",
        date: "2025-08-30T01:43:40.819Z",
        publisher: "Ministry of Ayush, Government of India",
        content: "complete",
        caseSensitive: true,
        meta: {
            versionId: Date.now().toString(),
            lastUpdated: new Date().toISOString(),
        },
        text: {
            status: "generated",
            div: '<div xmlns="http://www.w3.org/1999/xhtml">NAMASTE CodeSystem containing standardized AYUSH morbidity and terminologies.</div>',
        },
        concept: concepts,
    };

    // console.log(JSON.stringify(codeSystem, null, 2));

    return codeSystem;
}

function generateNamasteToIcdMap(dataRows) {
    const elements = dataRows
        .filter((row) => row.MappedICD11Code)
        .map((row) => ({
            code: row.NamasteCode,
            display: row.DisplayName,
            target: [
                {
                    code: row.MappedICD11Code,
                    display: row.MappedICD11Display,
                    relationship: "equivalent",
                    equivalence: "equivalent",
                },
            ],
        }));

    const conceptMap = {
        resourceType: "ConceptMap",
        id: "namaste-to-icd11",
        url: "http://example.gov.in/fhir/ConceptMap/namaste-to-icd11",
        version: "1.0.0",
        name: "NamasteToICD11",
        title: "NAMASTE to ICD-11 TM2 Mapping",
        status: "active",
        date: new Date().toISOString(),
        publisher: "Ministry of Ayush, Government of India",
        meta: {
            versionId: Date.now().toString(),
            lastUpdated: new Date().toISOString(),
        },
        text: {
            status: "generated",
            div: "<div xmlns='http://www.w3.org/1999/xhtml'>NAMASTE to ICD-11 TM2 ConceptMap.</div>",
        },
        group: [
            {
                source: "http://example.gov.in/fhir/CodeSystem/namaste",
                target: "http://hl7.org/fhir/sid/icd-11",
                element: elements,
            },
        ],
    };

    // console.log(JSON.stringify(conceptMap, null, 2));

    return conceptMap;
}

module.exports = { generateNamasteCodeSystem, generateNamasteToIcdMap };
