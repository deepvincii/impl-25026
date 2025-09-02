const express = require("express");
const cors = require("cors");

const { expandValueSet } = require("./controllers/valueSetExpand.js");
const { translateConcept } = require("./controllers/conceptMapTranslate.js");

const app = express();
app.use(express.json());
app.use(cors());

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
app.get("/fhir/ValueSet/$expansion", expandValueSet);

// translate
app.post("/fhir/ConceptMap/$translate", translateConcept);

// ingest bundle
app.post("/fhir/bundle", (req, res) => {
    res.json({ message: "Ingest Bundle, verify bearer to be real" });
});

app.listen(port, () => {
    console.log(`EMR Microservice listening on port ${port}`);
});
