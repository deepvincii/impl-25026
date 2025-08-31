const APP_CONFIG = require("../config/config");

const { searchICD } = require("../models/searchICD");
const { searchNAMASTE } = require("../models/searchNAMASTE");

async function expandValueSet(req, res) {
    const query = req.query.filter;

    const [icdResults, namasteResults] = await Promise.all([
        searchICD(query),
        searchNAMASTE(query),
    ]);

    const combinedResults = [...icdResults, ...namasteResults];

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
