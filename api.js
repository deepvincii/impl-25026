const express = require("express");
const csv = require("csv-parser");
const path = require("path");
const fs = require("fs");
const axios = require("axios");
const {
    generateNamasteCodeSystem,
    generateNamasteToIcdMap,
} = require("./services/fhirGenerator");
const { APP_CONFIG } = require("./config/config.js");

const { expandValueSet } = require("./controllers/valueSetExpand.js");

const app = express();
app.use(express.json());

let NamasteCodeSystem, namasteToIcdMap;
const port = 3001;
const results = [];

app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

app.get("/", (req, res) => {
    res.json({ status: 200 });
});

// search
app.get("/fhir/ValueSet/$expansion", (req, res) => {
    const filterTerm = req.query.filter;

    //!todo
    // ICD search over web

    // namaste local search
    const namasteResults = NamasteCodeSystem.concept
        .filter((c) =>
            c.display.toLowerCase().includes(filterTerm.toLowerCase())
        )
        .map((c) => ({
            system: "namasteSystem.url",
            code: c.code,
            display: c.display,
        }));

    const valueSetExpansion = {
        resourceType: "ValueSet",
        id: "namaste-conditions",
        version: APP_CONFIG.version,
        title: APP_CONFIG.appName,
        publisher: APP_CONFIG.publisher,
        status: "active",
        expansion: {
            timestamp: new Date().toISOString(),
            total: namasteResults.length,
            contains: namasteResults,
        },
    };

    res.json(valueSetExpansion);
});

// translate
app.post("/fhir/ConceptMap/$translate", (req, res) => {
    res.json({ message: "FHIR resource response for translate" });
});

// app.get("/fhir/ValueSet/$expand", async (req, res) => {
//     const filterTerm = req.query.filter || "";

//     let icdResults = [];
//     const urlv6 =
//         "https://clinicaltables.nlm.nih.gov/api/icd11_codes/v3/search?terms=min&maxList=5";

//     const url = `https://130.14.65.58/api/icd11_codes/v3/search?terms=${encodeURIComponent(
//         filterTerm
//     )}&maxList=5`;

//     try {
//         const response = await await axios.get(url, {
//             headers: { Host: "clinicaltables.nlm.nih.gov" },
//         });

//         const data = response.data;

//         // last element = array of results
//         const rows = data[data.length - 1];
//         icdResults = rows.map((row) => ({
//             system: "http://id.who.int/icd11/mms", // ICD-11 system URI
//             code: row[0],
//             display: row[1],
//         }));
//     } catch (err) {
//         console.error("Fetch error (ICD-11):", err);
//     }

//     // NAMASTE local search
//     const namasteResults = NamasteCodeSystem.concept
//         .filter((c) =>
//             c.display.toLowerCase().includes(filterTerm.toLowerCase())
//         )
//         .map((c) => ({
//             system: "namasteSystem.url",
//             code: c.code,
//             display: c.display,
//         }));

//     // Merge NAMASTE + ICD
//     const combinedResults = [...namasteResults, ...icdResults];

//     const valueSetExpansion = {
//         resourceType: "ValueSet",
//         id: "namaste-icd-valueset",
//         url: "http://yourserver/fhir/ValueSet/namaste-icd",
//         version: APP_CONFIG.version,
//         title: APP_CONFIG.appName,
//         publisher: APP_CONFIG.publisher,
//         status: "active",
//         expansion: {
//             timestamp: new Date().toISOString(),
//             total: combinedResults.length,
//             contains: combinedResults,
//         },
//     };

//     res.json(valueSetExpansion);
// });

// ingest bundle

app.post("/fhir/bundle", (req, res) => {
    res.json({ message: "Ingest Bundle, verify bearer to be real" });
});

app.listen(port, () => {
    // this is where i ingest NAMASTE.csv
    const filePath = path.join(__dirname, "/data/NAMASTE.csv");

    fs.createReadStream(filePath)
        .pipe(csv())
        .on("data", (data) => results.push(data))
        .on("end", () => {
            console.log("Loaded Namaste.csv");

            // this is where i generate resources CodeSystem, ConceptMap
            NamasteCodeSystem = generateNamasteCodeSystem(results);
            namasteToIcdMap = generateNamasteToIcdMap(results);
        });
    console.log(`PS:25026 listening on port ${port}`);
});
