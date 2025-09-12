const fs = require("fs");
const path = require("path");
let icdLocalIndex = null;

function loadSimpleTabulationOnce() {
    if (icdLocalIndex) return icdLocalIndex;

    const filePath = path.join(
        __dirname,
        "..",
        "data",
        "SimpleTabulation-ICD-11-MMS-en.txt"
    );

    let raw;
    try {
        raw = fs.readFileSync(filePath, "utf8");
    } catch (err) {
        console.error(
            "ICD-11 local search: failed to read SimpleTabulation file:",
            err.message
        );
        icdLocalIndex = [];
        return icdLocalIndex;
    }

    const lines = raw.split(/\r?\n/);
    if (lines.length === 0) {
        icdLocalIndex = [];
        return icdLocalIndex;
    }
    const header = lines[0].split("\t");
    const columnIndex = (name) => header.findIndex((h) => h.trim() === name);

    const codeIdx = columnIndex("Code");
    const titleIdx = columnIndex("Title");
    const kindIdx = columnIndex("ClassKind");
    const isLeafIdx = columnIndex("isLeaf");

    const index = [];
    for (let i = 1; i < lines.length; i += 1) {
        const line = lines[i];
        if (!line) continue;
        const cells = line.split("\t");

        const code = codeIdx >= 0 ? (cells[codeIdx] || "").trim() : "";
        const titleRaw = titleIdx >= 0 ? (cells[titleIdx] || "").trim() : "";
        if (!code) continue; // skip non-code rows (e.g., chapter or block without code)
        if (!titleRaw) continue;

        let display = titleRaw.replace(/^"|"$/g, ""); 
        display = display.replace(/^[-\s]+/, ""); 

        // Prefer category leaves when available
        const classKind = kindIdx >= 0 ? (cells[kindIdx] || "").trim() : "";
        const isLeaf = isLeafIdx >= 0 ? (cells[isLeafIdx] || "").trim() : "";

        index.push({
            code,
            display,
            classKind,
            isLeaf: /true/i.test(isLeaf),
        });
    }

    index.sort((a, b) => {
        if (a.isLeaf !== b.isLeaf) return a.isLeaf ? -1 : 1;
        return a.code.localeCompare(b.code);
    });

    icdLocalIndex = index.map((r) => ({ code: r.code, display: r.display }));
    return icdLocalIndex;
}

async function searchICDLocal(filterTerm, maxList = 7) {
    try {
        const index = loadSimpleTabulationOnce();
        if (!filterTerm) return [];

        const query = String(filterTerm).toLowerCase();
        const results = [];

        // Two-pass: codes first (exact/starts-with), then display substring
        for (const item of index) {
            const codeLower = item.code.toLowerCase();
            if (codeLower === query || codeLower.startsWith(query)) {
                results.push({
                    system: "http://id.who.int/icd11/mms",
                    code: item.code,
                    display: item.display,
                });
                if (results.length >= maxList) return results;
            }
        }

        for (const item of index) {
            if (results.length >= maxList) break;
            const displayLower = item.display.toLowerCase();
            const codeLower = item.code.toLowerCase();
            if (
                displayLower.includes(query) ||
                codeLower.includes(query) // fallback contains
            ) {
                // Avoid duplicates
                if (!results.some((r) => r.code === item.code)) {
                    results.push({
                        system: "http://id.who.int/icd11/mms",
                        code: item.code,
                        display: item.display,
                    });
                }
            }
        }

        return results.slice(0, maxList);
    } catch (err) {
        console.error("ICD-11 local search error:", err);
        return [];
    }
}

module.exports = { searchICDLocal };


