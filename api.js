const express = require("express");
const cors = require("cors");

const { expandValueSet } = require("./controllers/valueSetExpand.js");
const { translateConcept } = require("./controllers/conceptMapTranslate.js");
const { aiSearch } = require("./controllers/aiSearch.js");
const fhirBundleUpload = require("./controllers/fhirBundleUpload.js");
const authMiddleware = require("./middleware/authMiddleware.js");
const { writeAuditLog } = require("./utils/auditLogger.js");
const { AISearchService } = require("./services/aiService.js");
const getClientIp = require("./utils/getClientIP.js");
const getISTTimestamp = require("./utils/getISTTimestamp.js");
const { createConsent, getConsent } = require("./controllers/consentController.js");
const { uploadCsv } = require("./controllers/fileUpload.js");
const { getStatus } = require("./controllers/status.js");
const multer = require("multer");

const upload = multer({ storage: multer.memoryStorage() });

const app = express();
app.use(express.json());
app.use(cors());
app.set("trust proxy", true);

const port = process.env.PORT || 3001;

app.use((req, res, next) => {
    const auditEntry = {
        timestamp: getISTTimestamp(),
        method: req.method,
        path: req.url,
        clientIP: getClientIp(req),
        user: req.headers["x-abha-id"] || "unknown",
        purposeOfUse: req.headers["x-purpose-of-use"] || "unknown",
        status: null, // will be updated after response
    };

    // hook into res.send to capture status
    const originalSend = res.send;
    res.send = function (body) {
        auditEntry.status = res.statusCode;
        writeAuditLog(auditEntry);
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
app.post("/fhir/bundle", authMiddleware, fhirBundleUpload);

// upload csv
app.post("/upload-csv", upload.single('file'), uploadCsv);

// get status
app.get("/api/status", getStatus);

// consent
app.post("/api/fhir/Consent", createConsent);
app.get("/api/fhir/Consent/:id", getConsent);

app.get("/audit-log", (req, res) => {
    const fs = require("fs");
    fs.readFile("audit.log", "utf8", (err, data) => {
        if (err) {
            console.error(err);
            res.status(500).send("Error reading audit log");
            return;
        }
        res.set("Content-Type", "text/plain");
        res.send(data);
    });
});

app.listen(port, () => {
    console.log(`EMR Microservice listening on port ${port}`);
    // Initialize AI Service on startup
    AISearchService.getInstance()
        .then(() => {
            console.log("AI Service initialized and ready.");
        })
        .catch((error) => {
            console.error("Failed to initialize AI Service:", error);
        });
});
