const fs = require("fs");
const path = require("path");

let icd10Index = null;

const ICD10_CODE_RE = /^[A-TV-Z][0-9][0-9](?:\.[0-9A-Z]{1,4})?$/i;

function cleanDisplay(raw) {
    if (!raw) return "";
    const candidates = String(raw)
        .split(/[;|,]/)
        .map((s) => s.trim().replace(/^"|"$/g, ""))
        .filter((s) => s.length > 0 && !ICD10_CODE_RE.test(s));
    if (candidates.length === 0) return String(raw).trim();
    return candidates.reduce((a, b) => (b.length > a.length ? b : a));
}

function loadIcd10Once() {
    if (icd10Index) return icd10Index;
    const filePath = path.join(__dirname, "..", "data", "icd10code.txt");

    let raw;
    try {
        raw = fs.readFileSync(filePath, "utf8");
    } catch (err) {
        console.error("ICD-10 local search: failed to read icd10code.txt:", err.message);
        icd10Index = [];
        return icd10Index;
    }

    const lines = raw.split(/\r?\n/);
    const index = [];
    for (const line of lines) {
        if (!line) continue;
        const trimmed = line.trim();
        if (!trimmed) continue;

        let code = "";
        let display = "";


        const semi = trimmed.split(";").map((s) => s.trim()).filter(Boolean);
        if (semi.length >= 2) {

            const codeToken = semi.find((s) => ICD10_CODE_RE.test(s));
            if (codeToken) {
                code = codeToken.toUpperCase();

                const desc = cleanDisplay(semi.filter((s) => s !== codeToken).join("; "));
                display = desc;
            }
        }


        if (!code) {
            if (trimmed.includes(",")) {
                const [c, ...rest] = trimmed.split(",");
                if (ICD10_CODE_RE.test(c.trim())) {
                    code = c.trim().toUpperCase();
                    display = cleanDisplay(rest.join(","));
                }
            }
        }


        if (!code) {
            const m = trimmed.match(/^(\S+)\s+(.+)$/);
            if (m && ICD10_CODE_RE.test(m[1])) {
                code = m[1].toUpperCase();
                display = cleanDisplay(m[2]);
            }
        }

        if (!code) continue; 
        if (!display) display = "";
        index.push({ code, display });
    }


    index.sort((a, b) => a.code.localeCompare(b.code));
    icd10Index = index;
    return icd10Index;
}

async function searchICD10Local(filterTerm, maxList = 7) {
    try {
        const index = loadIcd10Once();
        if (!filterTerm) return [];
        const q = String(filterTerm).toLowerCase();

        const results = [];

        for (const item of index) {
            const codeLower = item.code.toLowerCase();
            if (codeLower === q || codeLower.startsWith(q)) {
                results.push({
                    system: "http://hl7.org/fhir/sid/icd-10",
                    code: item.code,
                    display: item.display,
                });
                if (results.length >= maxList) return results;
            }
        }


        for (const item of index) {
            if (results.length >= maxList) break;
            const dispLower = item.display.toLowerCase();
            const codeLower = item.code.toLowerCase();
            if (dispLower.includes(q) || codeLower.includes(q)) {
                if (!results.some((r) => r.code === item.code)) {
                    results.push({
                        system: "http://hl7.org/fhir/sid/icd-10",
                        code: item.code,
                        display: item.display,
                    });
                }
            }
        }
        return results.slice(0, maxList);
    } catch (err) {
        console.error("ICD-10 local search error:", err);
        return [];
    }
}

module.exports = { searchICD10Local };


