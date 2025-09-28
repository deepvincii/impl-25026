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

            const contentToAppend = fileContent
                .substring(fileContent.indexOf("\n") + 1)
                .trim();
            console.log("Content to append:", contentToAppend);

            if (!contentToAppend) {
                return res.status(400).send("No data to append.");
            }

            // Check if the existing file ends with a newline
            const existingData = data.trim();
            const needsNewline = !existingData.endsWith("\n");

            fs.appendFile(
                filePath,
                (needsNewline ? "\n" : "") + contentToAppend,
                async (err) => {
                    if (err) {
                        console.error("Error appending to file:", err);
                        return res.status(500).send("Error saving file.");
                    }

                    try {
                        // Generate FHIR resources first (fast operation)
                        const csvData = fs.readFileSync(filePath, "utf8");
                        const records = parse(csvData, {
                            columns: true,
                            skip_empty_lines: true,
                            relax_column_count: true,
                        });

                        const codeSystem = generateNamasteCodeSystem(records);
                        const conceptMap = generateNamasteToIcdMap(records);

                        // Send response immediately with FHIR resources
                        res.status(200).json({
                            message:
                                "File uploaded and FHIR resources generated successfully.",
                            codeSystem,
                            conceptMap,
                        });

                        // Update AI service in background (slow operation)
                        const aiService = await AISearchService.getInstance();
                        const newRecords = parse(contentToAppend, {
                            columns: true,
                            skip_empty_lines: true,
                            relax_column_count: true,
                        });

                        // Process new records in batches to reduce memory usage
                        const batchSize = aiService.batchSize;
                        for (let i = 0; i < newRecords.length; i += batchSize) {
                            const batch = newRecords.slice(i, i + batchSize);
                            
                            const batchPromises = batch.map(async (record) => {
                                const textToEmbed = `System: ${record.System}, Name: ${record.DisplayName}, Definition: ${record.Definition}`;
                                const embedding = await aiService.model(
                                    textToEmbed,
                                    {
                                        pooling: "mean",
                                        normalize: true,
                                    }
                                );

                                return {
                                    ...record,
                                    embedding: Array.from(embedding.data),
                                };
                            });

                            const batchResults = await Promise.all(batchPromises);
                            aiService.database.push(...batchResults);
                            
                            console.log(`Processed batch ${Math.floor(i / batchSize) + 1}/${Math.ceil(newRecords.length / batchSize)} of new records`);
                            
                            // Force garbage collection if available
                            if (global.gc) {
                                global.gc();
                            }
                        }

                        console.log(
                            `AI Service updated with ${newRecords.length} new records in background.`
                        );
                    } catch (aiError) {
                        console.error("Error updating AI service:", aiError);
                        // Don't fail the request if AI update fails
                        console.log(
                            "AI service update failed, but file upload was successful."
                        );
                    }
                }
            );
        } catch (e) {
            console.error("Error processing CSV:", e);
            res.status(500).send("Error processing CSV.");
        }
    });
}

module.exports = { uploadCsv };
