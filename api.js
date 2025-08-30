const express = require("express");
const csv = require("csv-parser");
const path = require("path");
const fs = require("fs");
const {
    generateNamasteCodeSystem,
    generateNamasteToIcdMap,
} = require("./services/fhirGenerator");
const { APP_CONFIG } = require("./config/config.js");

const app = express();

const port = 3000;
const results = [];

app.use(express.json());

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
    res.json({
        message: `FHIR resource response for search term: ${filterTerm}`,
    });
});

// translate
app.post("/fhir/ConceptMap/$translate", (req, res) => {
    res.json({ message: "FHIR resource response for translate" });
});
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
