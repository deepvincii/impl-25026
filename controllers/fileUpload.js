const fs = require("fs");

function uploadCsv(req, res) {
    if (!req.file) {
        return res.status(400).send("No file uploaded.");
    }

    const filePath = "./data/NAMASTE-apitest.csv";
    const fileContent = req.file.buffer.toString("utf8");

    // validate filecontent contains the exact columns needed and then append if not there then return fail

    fs.appendFile(filePath, fileContent, (err) => {
        if (err) {
            console.error("Error appending to file:", err);
            return res.status(500).send("Error saving file.");
        }
        res.status(200).send("File uploaded and content appended.");
    });
}

module.exports = { uploadCsv };
