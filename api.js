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
const {
    createConsent,
    getConsent,
} = require("./controllers/consentController.js");
const { uploadCsv } = require("./controllers/fileUpload.js");
const { getStatus } = require("./controllers/status.js");
const {
    addPatient,
    getPatients,
    deletePatient,
} = require("./controllers/patientController.js");
const {
    getProblems,
    addProblem,
    deleteProblem,
} = require("./controllers/problemListController.js");
const multer = require("multer");
const { getStatsSummary } = require("./controllers/statsController.js");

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
app.post("/upload-csv", upload.single("file"), uploadCsv);

// get status
app.get("/api/status", getStatus);

// patients
app.post("/api/patients", addPatient);
app.get("/api/patients", getPatients);
app.delete("/api/patients/:id", deletePatient);

// problem lists
app.get("/api/patients/:patientId/problems", getProblems);
app.post("/api/patients/:patientId/problems", addProblem);
app.delete("/api/problems/:problemId", deleteProblem);

// consent
app.post("/api/fhir/Consent", createConsent);
app.get("/api/fhir/Consent/:id", getConsent);

// FHIR Bundle management
const {
    getBundles,
    getBundleById,
    getPatientBundles,
} = require("./controllers/bundleController.js");
app.get("/api/bundles", getBundles);
app.get("/api/bundles/:id", getBundleById);
app.get("/api/patients/:patientId/bundles", getPatientBundles);
app.post("/api/bundles/upload", fhirBundleUpload);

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

// statistics
app.get("/api/stats/summary", getStatsSummary);

// Test endpoint for debugging
app.get("/api/test", async (req, res) => {
    try {
        const db = require("./database.js");
        const result = await db.query("SELECT COUNT(*) as count FROM patients");
        res.json({ success: true, count: result.rows[0].count });
    } catch (error) {
        console.error("Test error:", error);
        res.status(500).json({ error: error.message });
    }
});


app.listen(port, () => {
    console.log(`EMR Microservice listening on port ${port}`);
    console.log("Database connection established and ready.");
    console.log("API endpoints are available for immediate use.");
    
    // Initialize AI Service in background (non-blocking)
    setImmediate(() => {
        AISearchService.getInstance()
            .then(() => {
                console.log("AI Service initialized and ready.");
            })
            .catch((error) => {
                console.error("Failed to initialize AI Service:", error);
                console.log("API will continue to work without AI features.");
            });
    });
});
