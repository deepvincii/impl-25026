const csv = require("csv-parser");
const path = require("path");
const fs = require("fs");
const {
    generateNamasteCodeSystem,
    generateNamasteToIcdMap,
} = require("../services/fhirGenerator");

async function searchNAMASTE(filterTerm) {
    const filePath = path.join(__dirname, "../data/NAMASTE.csv");

    return new Promise((resolve, reject) => {
        let results = [];

        fs.createReadStream(filePath)
            .pipe(csv({ skip_empty_lines: true }))
            .on("data", (data) => results.push(data))
            .on("end", () => {
                console.log("Loaded Namaste.csv");

                // Generate CodeSystem
                const NamasteCodeSystem = generateNamasteCodeSystem(results);

                const namasteResults = NamasteCodeSystem.concept
                    .filter((c) => {
                        const searchTerm = filterTerm.toLowerCase();
                        return (
                            (c.code && c.code.toLowerCase().includes(searchTerm)) ||
                            c.display.toLowerCase().includes(searchTerm) ||
                            (c.definition &&
                                c.definition.toLowerCase().includes(searchTerm))
                        );
                    })
                    .map((c) => ({
                        system: NamasteCodeSystem.url,
                        code: c.code,
                        display: c.display,
                        definition: c.definition || undefined,
                    }));

                resolve(namasteResults);
            })
            .on("error", (err) => reject(err));
    });
}

module.exports = { searchNAMASTE };
