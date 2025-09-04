const fs = require("fs");
const path = require("path");

const auditLogFilePath = path.join(__dirname, "..", "audit.log");

const writeAuditLog = (logEntry) => {
    const logString = JSON.stringify(logEntry) + "\n";
    fs.appendFile(auditLogFilePath, logString, (err) => {
        if (err) {
            console.error("Failed to write audit log:", err);
        } else {
            console.log("Audit log written:", logEntry.path, logEntry.status);
        }
    });
};

module.exports = { writeAuditLog };
