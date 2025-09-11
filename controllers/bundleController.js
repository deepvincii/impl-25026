const db = require("../database.js");

// Save FHIR Bundle to database
const saveBundle = async (req, res) => {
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

        const result = await db.query(
            `INSERT INTO fhir_bundles 
             (id, patient_id, encounter_id, bundle_type, status, timestamp, bundle_data, total_resources, dual_coded_resources)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
             ON CONFLICT (id) DO UPDATE SET
             patient_id = EXCLUDED.patient_id,
             encounter_id = EXCLUDED.encounter_id,
             bundle_type = EXCLUDED.bundle_type,
             status = EXCLUDED.status,
             timestamp = EXCLUDED.timestamp,
             bundle_data = EXCLUDED.bundle_data,
             total_resources = EXCLUDED.total_resources,
             dual_coded_resources = EXCLUDED.dual_coded_resources,
             created_at = CURRENT_TIMESTAMP
             RETURNING *`,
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
            ]
        );

        // Save individual resources
        await saveBundleResources(bundle.id, bundle.entry, patientId);

        res.status(200).json({
            message: "FHIR Bundle saved successfully",
            bundleId: bundle.id,
            patientId: patientId,
            encounterId: encounterId,
            totalResources: bundle.entry?.length || 0,
            dualCodedResources: dualCodedCount,
            validation: validationResult,
        });
    } catch (error) {
        console.error("Error processing FHIR Bundle:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

// Save individual resources from bundle
const saveBundleResources = async (bundleId, entries, patientId) => {
    if (!entries) return;

    const resourcePromises = entries.map(async (entry) => {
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

            try {
                await db.query(
                    `INSERT INTO fhir_resources 
                     (id, bundle_id, resource_type, resource_data, patient_id, has_dual_coding)
                     VALUES ($1, $2, $3, $4, $5, $6)
                     ON CONFLICT (id) DO UPDATE SET
                     bundle_id = EXCLUDED.bundle_id,
                     resource_type = EXCLUDED.resource_type,
                     resource_data = EXCLUDED.resource_data,
                     patient_id = EXCLUDED.patient_id,
                     has_dual_coding = EXCLUDED.has_dual_coding,
                     created_at = CURRENT_TIMESTAMP`,
                    [
                        resource.id,
                        bundleId,
                        resource.resourceType,
                        resourceData,
                        patientId,
                        hasDualCoding,
                    ]
                );
            } catch (err) {
                console.error("Error saving resource:", err);
            }
        }
    });

    await Promise.all(resourcePromises);
};

// Get all bundles
const getBundles = async (req, res) => {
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
        let paramCount = 1;

        if (patientId) {
            query += ` AND patient_id = $${paramCount}`;
            params.push(patientId);
            paramCount++;
        }

        if (status) {
            query += ` AND status = $${paramCount}`;
            params.push(status);
            paramCount++;
        }

        query += ` ORDER BY created_at DESC LIMIT $${paramCount} OFFSET $${paramCount + 1}`;
        params.push(parseInt(limit), parseInt(offset));

        const bundlesResult = await db.query(query, params);

        // Calculate statistics
        const statsResult = await db.query(`
            SELECT 
                COUNT(*) as totalBundles,
                SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successfulBundles,
                SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingBundles,
                SUM(CASE WHEN status = 'error' THEN 1 ELSE 0 END) as errorBundles,
                SUM(total_resources) as totalResources,
                SUM(dual_coded_resources) as dualCodedResources
             FROM fhir_bundles
        `);

        res.json({
            bundles: bundlesResult.rows,
            stats: statsResult.rows[0] || {
                totalBundles: 0,
                successfulBundles: 0,
                pendingBundles: 0,
                errorBundles: 0,
                totalResources: 0,
                dualCodedResources: 0,
            },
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
const getBundleById = async (req, res) => {
    try {
        const { id } = req.params;

        const bundleResult = await db.query(
            `SELECT * FROM fhir_bundles WHERE id = $1`,
            [id]
        );

        if (bundleResult.rows.length === 0) {
            return res.status(404).json({
                message: "Bundle not found",
            });
        }

        const bundle = bundleResult.rows[0];

        // Parse bundle data
        const bundleData = JSON.parse(bundle.bundle_data);

        // Get individual resources
        const resourcesResult = await db.query(
            `SELECT * FROM fhir_resources WHERE bundle_id = $1 ORDER BY created_at`,
            [id]
        );

        res.json({
            ...bundle,
            bundle_data: bundleData,
            resources: resourcesResult.rows || [],
        });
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
const getPatientBundles = async (req, res) => {
    try {
        const { patientId } = req.params;

        const result = await db.query(
            `SELECT 
                id, patient_id, encounter_id, bundle_type, status, 
                timestamp, total_resources, dual_coded_resources, created_at
             FROM fhir_bundles 
             WHERE patient_id = $1 
             ORDER BY created_at DESC`,
            [patientId]
        );

        res.json({
            patientId,
            bundles: result.rows,
            count: result.rows.length,
        });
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
