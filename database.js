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
});

module.exports = db;
