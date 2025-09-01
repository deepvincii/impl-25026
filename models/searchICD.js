const axios = require("axios");

async function searchICD(filterTerm) {
    let icdResults = [];

    // using ipv4 instead of ipv6 due to DNS issues that doesn't resolves on college wifi
    const url = `https://130.14.65.58/api/icd11_codes/v3/search?terms=${encodeURIComponent(
        filterTerm
    )}&maxList=5`;

    try {
        const response = await await axios.get(url, {
            headers: { Host: "clinicaltables.nlm.nih.gov" },
        });

        const data = response.data;

        // last element = array of results
        const rows = data[data.length - 1];
        icdResults = rows.map((row) => ({
            system: "http://id.who.int/icd11/mms", // ICD-11 system URI
            code: row[0],
            display: row[1],
        }));
    } catch (err) {
        console.error("Fetch error (ICD-11):", err);
    }

    return icdResults;
}

module.exports = { searchICD };
// const filterTerm = req.query.filter || "";

// let icdResults = [];
// const urlv6 =
//     "https://clinicaltables.nlm.nih.gov/api/icd11_codes/v3/search?terms=min&maxList=5";

// const url = `https://130.14.65.58/api/icd11_codes/v3/search?terms=${encodeURIComponent(
//     filterTerm
// )}&maxList=5`;

// try {
//     const response = await await axios.get(url, {
//         headers: { Host: "clinicaltables.nlm.nih.gov" },
//     });

//     const data = response.data;

//     // last element = array of results
//     const rows = data[data.length - 1];
//     icdResults = rows.map((row) => ({
//         system: "http://id.who.int/icd11/mms", // ICD-11 system URI
//         code: row[0],
//         display: row[1],
//     }));
// } catch (err) {
//     console.error("Fetch error (ICD-11):", err);
// }

// // NAMASTE local search
// const namasteResults = NamasteCodeSystem.concept
//     .filter((c) => c.display.toLowerCase().includes(filterTerm.toLowerCase()))
//     .map((c) => ({
//         system: "namasteSystem.url",
//         code: c.code,
//         display: c.display,
//     }));

// // Merge NAMASTE + ICD
// const combinedResults = [...namasteResults, ...icdResults];

// const valueSetExpansion = {
//     resourceType: "ValueSet",
//     id: "namaste-icd-valueset",
//     url: "http://yourserver/fhir/ValueSet/namaste-icd",
//     version: APP_CONFIG.version,
//     title: APP_CONFIG.appName,
//     publisher: APP_CONFIG.publisher,
//     status: "active",
//     expansion: {
//         timestamp: new Date().toISOString(),
//         total: combinedResults.length,
//         contains: combinedResults,
//     },
// };

// res.json(valueSetExpansion);
