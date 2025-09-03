const express = require("express");
const cors = require("cors");

const { expandValueSet } = require("./controllers/valueSetExpand.js");
const { translateConcept } = require("./controllers/conceptMapTranslate.js");
const { aiSearch } = require("./controllers/aiSearch.js");

const app = express();
app.use(express.json());
app.use(cors());

const port = 3001;
let auditEvents = [];

app.use((req, res, next) => {
    const auditEntry = {
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.url,
        clientIP: req.ip,
        user: req.headers["x-abha-id"] || "unknown",
        purposeOfUse: req.headers["x-purpose-of-use"] || "unknown",
        status: null, // will be updated after response
    };

    // hook into res.send to capture status
    const originalSend = res.send;
    res.send = function (body) {
        console.log(auditEntry);
        auditEntry.status = res.statusCode;
        auditEvents.push(auditEntry);
        originalSend.call(this, body);
    };
    next();
});

app.get("/", (req, res) => {
    res.json({ status: 200 });
});

// search
app.get("/fhir/ValueSet/$expansion", expandValueSet);

// translate
app.post("/fhir/ConceptMap/$translate", translateConcept);

// ai search
app.post("/fhir/ai-search", aiSearch);

// ingest bundle
app.post("/fhir/bundle", (req, res) => {
    res.json({ message: "Ingest Bundle, verify bearer to be real" });
});

app.listen(port, () => {
    console.log(`EMR Microservice listening on port ${port}`);
});
