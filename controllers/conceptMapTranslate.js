
const fs = require("fs");
const csv = require("csv-parser");
const { generateNamasteToIcdMap } = require("../services/fhirGenerator.js");

async function translateConcept(req, res) {
    const { source, target, code } = req.body;

    const dataRows = [];
    fs.createReadStream("./data/NAMASTE.csv")
        .pipe(csv())
        .on("data", (row) => {
            dataRows.push(row);
        })
        .on("end", () => {
            const conceptMap = generateNamasteToIcdMap(dataRows);

            let matches = [];

            if (source === "http://namaste-health.org/fhir/ValueSet/NAMASTE" && target === "http://hl7.org/fhir/sid/icd-11") {
                const group = conceptMap.group[0];
                const element = group.element.find(e => e.code === code);
                if (element) {
                    matches = element.target.map(t => ({
                        equivalence: t.equivalence || "equivalent",
                        concept: {
                            code: t.code,
                            display: t.display,
                            system: group.target
                        }
                    }));
                }
            } else if (source === "http://hl7.org/fhir/sid/icd-11" && target === "http://namaste-health.org/fhir/ValueSet/NAMASTE") {
                const group = conceptMap.group[0];
                group.element.forEach(element => {
                    const target = element.target.find(t => t.code === code);
                    if (target) {
                        matches.push({
                            equivalence: target.equivalence || "equivalent",
                            concept: {
                                code: element.code,
                                display: element.display,
                                system: group.source
                            }
                        });
                    }
                });
            }

            const parameters = {
                resourceType: "Parameters",
                parameter: [
                    {
                        name: "result",
                        valueBoolean: matches.length > 0
                    },
                    {
                        name: "match",
                        part: matches.map(match => ({
                            name: "match",
                            part: [
                                {
                                    name: "equivalence",
                                    valueCode: match.equivalence
                                },
                                {
                                    name: "concept",
                                    valueCoding: match.concept
                                }
                            ]
                        }))
                    }
                ]
            };

            res.json(parameters);
        });
}

module.exports = { translateConcept };
