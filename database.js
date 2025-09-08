const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("./namaste.db", (err) => {
    if (err) {
        console.error(err.message);
    }
    console.log("Connected to the namaste database.");
});

db.serialize(() => {
    db.run(`CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    age INTEGER,
    gender TEXT
  )`);

    // Add missing columns if they don't exist (for existing databases)
    db.run(`ALTER TABLE patients ADD COLUMN age INTEGER`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding age column:", err.message);
        }
    });

    db.run(`ALTER TABLE patients ADD COLUMN gender TEXT`, (err) => {
        if (err && !err.message.includes("duplicate column name")) {
            console.error("Error adding gender column:", err.message);
        }
    });

    db.run(`CREATE TABLE IF NOT EXISTS problem_lists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id INTEGER,
    problem TEXT NOT NULL,
    FOREIGN KEY (patient_id) REFERENCES patients (id)
  )`);

    // FHIR Bundles table
    db.run(`CREATE TABLE IF NOT EXISTS fhir_bundles (
    id TEXT PRIMARY KEY,
    patient_id INTEGER,
    encounter_id TEXT,
    bundle_type TEXT NOT NULL,
    status TEXT DEFAULT 'success',
    timestamp TEXT NOT NULL,
    bundle_data TEXT NOT NULL,
    total_resources INTEGER DEFAULT 0,
    dual_coded_resources INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patient_id) REFERENCES patients (id)
  )`);

    // FHIR Resources table for individual resource tracking
    db.run(`CREATE TABLE IF NOT EXISTS fhir_resources (
    id TEXT PRIMARY KEY,
    bundle_id TEXT,
    resource_type TEXT NOT NULL,
    resource_data TEXT NOT NULL,
    patient_id INTEGER,
    has_dual_coding BOOLEAN DEFAULT FALSE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (bundle_id) REFERENCES fhir_bundles (id),
    FOREIGN KEY (patient_id) REFERENCES patients (id)
  )`);
});

module.exports = db;
