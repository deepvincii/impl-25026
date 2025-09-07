const fs = require("fs");
const { AISearchService } = require("../services/aiService.js");
const { parse } = require("csv-parse/sync");
const {
    generateNamasteCodeSystem,
    generateNamasteToIcdMap,
} = require("../services/fhirGenerator.js");

function uploadCsv(req, res) {
    if (!req.file) {
        return res.status(400).send("No file uploaded.");
    }

    console.log("Uploaded file content:", req.file.buffer.toString("utf8"));

    const filePath = "./data/NAMASTE.csv";
    const fileContent = req.file.buffer.toString("utf8");

    fs.readFile(filePath, "utf8", (err, data) => {
        if (err) {
            console.error("Error reading file:", err);
            return res.status(500).send("Error reading existing file.");
        }

        try {
            const existingHeader = data.split("\n")[0].trim().split(",");
            const uploadedHeader = fileContent.split("\n")[0].trim().split(",");

            console.log("Existing header:", existingHeader);
            console.log("Uploaded header:", uploadedHeader);

            if (existingHeader.length !== uploadedHeader.length) {
                return res
                    .status(400)
                    .send(
                        `CSV column count mismatch. Expected ${existingHeader.length} columns, but got ${uploadedHeader.length}.`
                    );
            }

            for (let i = 0; i < existingHeader.length; i++) {
                if (existingHeader[i].trim() !== uploadedHeader[i].trim()) {
                    return res
                        .status(400)
                        .send(
                            `CSV header mismatch. Expected header: ${existingHeader.join(
                                ","
                            )}. Uploaded header: ${uploadedHeader.join(",")}.`
                        );
                }
            }

            const contentToAppend = fileContent.substring(
                fileContent.indexOf("\n") + 1
            );
            console.log("Content to append:", contentToAppend);

            if (!contentToAppend) {
                return res.status(400).send("No data to append.");
            }

            fs.appendFile(filePath, "\n" + contentToAppend, async (err) => {
                if (err) {
                    console.error("Error appending to file:", err);
                    return res.status(500).send("Error saving file.");
                }

                try {
                    const aiService = await AISearchService.getInstance();
                    await aiService.reinitialize();

                    const csvData = fs.readFileSync(filePath, "utf8");
                    const records = parse(csvData, {
                        columns: true,
                        skip_empty_lines: true,
                        relax_column_count: true,
                    });

                    const codeSystem = generateNamasteCodeSystem(records);
                    const conceptMap = generateNamasteToIcdMap(records);

                    res.status(200).json({
                        message: "File uploaded, content appended, and AI service reinitialized.",
                        codeSystem,
                        conceptMap,
                    });
                } catch (aiError) {
                    console.error("Error updating AI service:", aiError);
                    res.status(500).send(
                        "File uploaded, but failed to update AI service."
                    );
                }
            });
        } catch (e) {
            console.error("Error processing CSV:", e);
            res.status(500).send("Error processing CSV.");
        }
    });
}

module.exports = { uploadCsv };
