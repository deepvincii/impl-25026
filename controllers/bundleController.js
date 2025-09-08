const db = require("../database.js");

// Save FHIR Bundle to database
const saveBundle = (req, res) => {
    try {
        const bundle = req.body;

        // Validate FHIR Bundle
        if (!bundle || bundle.resourceType !== "Bundle") {
            return res.status(400).json({
                message: "Invalid FHIR Bundle provided.",
                error: "Bundle must have resourceType 'Bundle'",
            });
        }

        // Extract patient ID from bundle
        const patientEntry = bundle.entry?.find(
            (entry) => entry.resource?.resourceType === "Patient"
        );

        if (!patientEntry) {
            return res.status(400).json({
                message: "Bundle must contain a Patient resource.",
                error: "No Patient resource found in bundle",
            });
        }

        const patientId = patientEntry.resource.id;
        const encounterId = bundle.entry?.find(
            (entry) => entry.resource?.resourceType === "Encounter"
        )?.resource?.id;

        // Count dual-coded resources (Conditions with both NAMASTE and ICD-11 codes)
        const dualCodedCount =
            bundle.entry?.filter((entry) => {
                if (entry.resource?.resourceType === "Condition") {
                    const codings = entry.resource.code?.coding || [];
                    const hasNamaste = codings.some((c) =>
                        c.system?.includes("namaste")
                    );
                    const hasIcd11 = codings.some((c) =>
                        c.system?.includes("icd-11")
                    );
                    return hasNamaste && hasIcd11;
                }
                return false;
            }).length || 0;

        // Validate bundle structure
        const validationResult = validateBundle(bundle);
        if (!validationResult.isValid) {
            return res.status(400).json({
                message: "Bundle validation failed",
                errors: validationResult.errors,
            });
        }

        // Save bundle to database
        const bundleData = JSON.stringify(bundle);
        const timestamp = new Date().toISOString();

        db.run(
            `INSERT OR REPLACE INTO fhir_bundles 
             (id, patient_id, encounter_id, bundle_type, status, timestamp, bundle_data, total_resources, dual_coded_resources)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                bundle.id,
                patientId,
                encounterId,
                bundle.type,
                "success",
                timestamp,
                bundleData,
                bundle.entry?.length || 0,
                dualCodedCount,
            ],
            function (err) {
                if (err) {
                    console.error("Error saving bundle:", err);
                    return res.status(500).json({
                        message: "Failed to save bundle to database",
                        error: err.message,
                    });
                }

                // Save individual resources
                saveBundleResources(bundle.id, bundle.entry, patientId);

                res.status(200).json({
                    message: "FHIR Bundle saved successfully",
                    bundleId: bundle.id,
                    patientId: patientId,
                    encounterId: encounterId,
                    totalResources: bundle.entry?.length || 0,
                    dualCodedResources: dualCodedCount,
                    validation: validationResult,
                });
            }
        );
    } catch (error) {
        console.error("Error processing FHIR Bundle:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Save individual resources from bundle
const saveBundleResources = (bundleId, entries, patientId) => {
    if (!entries) return;

    entries.forEach((entry) => {
        if (entry.resource) {
            const resource = entry.resource;
            const resourceData = JSON.stringify(resource);

            // Check if resource has dual coding
            let hasDualCoding = false;
            if (
                resource.resourceType === "Condition" &&
                resource.code?.coding
            ) {
                const codings = resource.code.coding;
                const hasNamaste = codings.some((c) =>
                    c.system?.includes("namaste")
                );
                const hasIcd11 = codings.some((c) =>
                    c.system?.includes("icd-11")
                );
                hasDualCoding = hasNamaste && hasIcd11;
            }

            db.run(
                `INSERT OR REPLACE INTO fhir_resources 
                 (id, bundle_id, resource_type, resource_data, patient_id, has_dual_coding)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [
                    resource.id,
                    bundleId,
                    resource.resourceType,
                    resourceData,
                    patientId,
                    hasDualCoding,
                ],
                function (err) {
                    if (err) {
                        console.error("Error saving resource:", err);
                    }
                }
            );
        }
    });
};

// Get all bundles
const getBundles = (req, res) => {
    try {
        const { patientId, status, limit = 50, offset = 0 } = req.query;

        let query = `
            SELECT 
                id, patient_id, encounter_id, bundle_type, status, 
                timestamp, bundle_data, total_resources, dual_coded_resources, created_at
            FROM fhir_bundles 
            WHERE 1=1
        `;
        const params = [];

        if (patientId) {
            query += " AND patient_id = ?";
            params.push(patientId);
        }

        if (status) {
            query += " AND status = ?";
            params.push(status);
        }

        query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
        params.push(parseInt(limit), parseInt(offset));

        db.all(query, params, (err, rows) => {
            if (err) {
                console.error("Error fetching bundles:", err);
                return res.status(500).json({
                    message: "Failed to fetch bundles",
                    error: err.message,
                });
            }

            // Calculate statistics
            db.get(
                `SELECT 
                    COUNT(*) as totalBundles,
                    SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successfulBundles,
                    SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingBundles,
                    SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errorBundles,
                    SUM(total_resources) as totalResources,
                    SUM(dual_coded_resources) as dualCodedResources
                 FROM fhir_bundles`,
                (err, stats) => {
                    if (err) {
                        console.error("Error fetching stats:", err);
                    }

                    res.json({
                        bundles: rows,
                        stats: stats || {
                            totalBundles: 0,
                            successfulBundles: 0,
                            pendingBundles: 0,
                            errorBundles: 0,
                            totalResources: 0,
                            dualCodedResources: 0,
                        },
                    });
                }
            );
        });
    } catch (error) {
        console.error("Error fetching bundles:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Get bundle by ID with full details
const getBundleById = (req, res) => {
    try {
        const { id } = req.params;

        db.get(
            `SELECT * FROM fhir_bundles WHERE id = ?`,
            [id],
            (err, bundle) => {
                if (err) {
                    console.error("Error fetching bundle:", err);
                    return res.status(500).json({
                        message: "Failed to fetch bundle",
                        error: err.message,
                    });
                }

                if (!bundle) {
                    return res.status(404).json({
                        message: "Bundle not found",
                    });
                }

                // Parse bundle data
                const bundleData = JSON.parse(bundle.bundle_data);

                // Get individual resources
                db.all(
                    `SELECT * FROM fhir_resources WHERE bundle_id = ? ORDER BY created_at`,
                    [id],
                    (err, resources) => {
                        if (err) {
                            console.error("Error fetching resources:", err);
                        }

                        res.json({
                            ...bundle,
                            bundle_data: bundleData,
                            resources: resources || [],
                        });
                    }
                );
            }
        );
    } catch (error) {
        console.error("Error fetching bundle:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Validate FHIR Bundle structure
const validateBundle = (bundle) => {
    const errors = [];
    const warnings = [];

    // Check required fields
    if (!bundle.id) errors.push("Bundle must have an ID");
    if (!bundle.type) errors.push("Bundle must have a type");
    if (!bundle.timestamp) errors.push("Bundle must have a timestamp");
    if (!bundle.entry || !Array.isArray(bundle.entry)) {
        errors.push("Bundle must have an entry array");
    }

    // Check for required resources
    const resourceTypes =
        bundle.entry?.map((e) => e.resource?.resourceType) || [];
    if (!resourceTypes.includes("Patient")) {
        errors.push("Bundle must contain a Patient resource");
    }

    // Check for dual coding in Condition resources
    const conditionResources =
        bundle.entry?.filter((e) => e.resource?.resourceType === "Condition") ||
        [];

    conditionResources.forEach((entry, index) => {
        const condition = entry.resource;
        const codings = condition.code?.coding || [];

        if (codings.length === 0) {
            errors.push(`Condition ${index + 1} must have at least one coding`);
        } else {
            const hasNamaste = codings.some((c) =>
                c.system?.includes("namaste")
            );
            const hasIcd11 = codings.some((c) => c.system?.includes("icd-11"));

            if (!hasNamaste) {
                warnings.push(
                    `Condition ${index + 1} should include NAMASTE coding`
                );
            }
            if (!hasIcd11) {
                warnings.push(
                    `Condition ${index + 1} should include ICD-11 coding`
                );
            }
        }
    });

    return {
        isValid: errors.length === 0,
        errors,
        warnings,
        resourceCount: bundle.entry?.length || 0,
        hasPatient: resourceTypes.includes("Patient"),
        hasEncounter: resourceTypes.includes("Encounter"),
        hasConditions: resourceTypes.includes("Condition"),
        dualCodedConditions: conditionResources.filter((entry) => {
            const codings = entry.resource.code?.coding || [];
            const hasNamaste = codings.some((c) =>
                c.system?.includes("namaste")
            );
            const hasIcd11 = codings.some((c) => c.system?.includes("icd-11"));
            return hasNamaste && hasIcd11;
        }).length,
    };
};

// Get bundles for a specific patient
const getPatientBundles = (req, res) => {
    try {
        const { patientId } = req.params;

        db.all(
            `SELECT 
                id, patient_id, encounter_id, bundle_type, status, 
                timestamp, total_resources, dual_coded_resources, created_at
             FROM fhir_bundles 
             WHERE patient_id = ? 
             ORDER BY created_at DESC`,
            [patientId],
            (err, rows) => {
                if (err) {
                    console.error("Error fetching patient bundles:", err);
                    return res.status(500).json({
                        message: "Failed to fetch patient bundles",
                        error: err.message,
                    });
                }

                res.json({
                    patientId,
                    bundles: rows,
                    count: rows.length,
                });
            }
        );
    } catch (error) {
        console.error("Error fetching patient bundles:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

module.exports = {
    saveBundle,
    getBundles,
    getBundleById,
    getPatientBundles,
    validateBundle,
};
