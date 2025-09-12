const APP_CONFIG = require("../config/config");

const { searchICD } = require("../models/searchICD");
const { searchICDLocal } = require("../models/searchICDLocal");
const { searchICD10Local } = require("../models/searchICD10Local");
const { searchNAMASTE } = require("../models/searchNAMASTE");

async function expandValueSet(req, res) {
    const query = req.query.filter;

    const mode = (req.query.mode || "offline").toString().toLowerCase();
    const icd = (req.query.icd || "icd11").toString().toLowerCase();
    const useOnline = mode === "online";

    const [icdResults, namasteResults] = await Promise.all([
        icd === "icd10"
            ? searchICD10Local(query) // ICD-10 only supports local
            : useOnline
                ? searchICD(query)
                : searchICDLocal(query),
        searchNAMASTE(query),
    ]);

    const combinedResults = [...namasteResults, ...icdResults];

    const valueSetExpansion = {
        resourceType: "ValueSet",
        id: "namaste-icd-valueset",
        url: "http://yourserver/fhir/ValueSet/namaste-icd",
        version: APP_CONFIG.version,
        title: APP_CONFIG.appName,
        publisher: APP_CONFIG.publisher,
        status: "active",
        expansion: {
            timestamp: new Date().toISOString(),
            total: combinedResults.length,
            contains: combinedResults,
        },
    };
    res.json(valueSetExpansion);
}

module.exports = { expandValueSet };
