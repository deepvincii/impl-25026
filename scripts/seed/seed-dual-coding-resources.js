const db = require("../../database.js");

async function seedDualCodingResources() {
    try {
        console.log("Seeding dual coding resources...");

        // Sample Condition resources with dual coding (NAMASTE + ICD-11)
        const conditionResources = [
            {
                bundle_id: "bundle-patient-1-1757538578449",
                resource_type: "Condition",
                resource_data: {
                    id: "condition-1",
                    resourceType: "Condition",
                    code: {
                        coding: [
                            {
                                system: "http://namaste-codes.org",
                                code: "AAE-01-Amavata",
                                display: "Amavata (Rheumatoid Arthritis)"
                            },
                            {
                                system: "http://hl7.org/fhir/sid/icd-11",
                                code: "FA20",
                                display: "Rheumatoid arthritis"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/1"
                    },
                    clinicalStatus: {
                        coding: [
                            {
                                system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                code: "active"
                            }
                        ]
                    }
                },
                patient_id: 1,
                has_dual_coding: true
            },
            {
                bundle_id: "bundle-patient-2-1757539557980",
                resource_type: "Condition",
                resource_data: {
                    id: "condition-2",
                    resourceType: "Condition",
                    code: {
                        coding: [
                            {
                                system: "http://namaste-codes.org",
                                code: "AAE-02-Sandhigatavata",
                                display: "Sandhigata vata (Osteoarthritis)"
                            },
                            {
                                system: "http://hl7.org/fhir/sid/icd-11",
                                code: "FA00.Z",
                                display: "Osteoarthritis"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/2"
                    },
                    clinicalStatus: {
                        coding: [
                            {
                                system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                code: "active"
                            }
                        ]
                    }
                },
                patient_id: 2,
                has_dual_coding: true
            },
            {
                bundle_id: "bundle-patient-3-1757564389723",
                resource_type: "Condition",
                resource_data: {
                    id: "condition-3",
                    resourceType: "Condition",
                    code: {
                        coding: [
                            {
                                system: "http://namaste-codes.org",
                                code: "AAE-03-Prameha",
                                display: "Prameha (Diabetes)"
                            },
                            {
                                system: "http://hl7.org/fhir/sid/icd-11",
                                code: "5A10",
                                display: "Type 2 diabetes mellitus"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/3"
                    },
                    clinicalStatus: {
                        coding: [
                            {
                                system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                code: "active"
                            }
                        ]
                    }
                },
                patient_id: 3,
                has_dual_coding: true
            },
            {
                bundle_id: "bundle-patient-4-1757568029258",
                resource_type: "Condition",
                resource_data: {
                    id: "condition-4",
                    resourceType: "Condition",
                    code: {
                        coding: [
                            {
                                system: "http://namaste-codes.org",
                                code: "AAE-04-Kasa",
                                display: "Kasa (Cough)"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/4"
                    },
                    clinicalStatus: {
                        coding: [
                            {
                                system: "http://terminology.hl7.org/CodeSystem/condition-clinical",
                                code: "active"
                            }
                        ]
                    }
                },
                patient_id: 4,
                has_dual_coding: false
            },
            {
                bundle_id: "bundle-patient-1-1757538578449",
                resource_type: "Observation",
                resource_data: {
                    id: "observation-1",
                    resourceType: "Observation",
                    code: {
                        coding: [
                            {
                                system: "http://loinc.org",
                                code: "33747-0",
                                display: "Blood pressure"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/1"
                    },
                    valueQuantity: {
                        value: 120,
                        unit: "mmHg"
                    }
                },
                patient_id: 1,
                has_dual_coding: false
            },
            {
                bundle_id: "bundle-patient-2-1757539557980",
                resource_type: "Observation",
                resource_data: {
                    id: "observation-2",
                    resourceType: "Observation",
                    code: {
                        coding: [
                            {
                                system: "http://loinc.org",
                                code: "33747-0",
                                display: "Blood pressure"
                            }
                        ]
                    },
                    subject: {
                        reference: "Patient/2"
                    },
                    valueQuantity: {
                        value: 130,
                        unit: "mmHg"
                    }
                },
                patient_id: 2,
                has_dual_coding: false
            }
        ];

        // First, ensure we have the required patients
        const requiredPatientIds = [...new Set(conditionResources.map(r => r.patient_id))];
        for (const patientId of requiredPatientIds) {
            // Check if patient exists, if not create it
            const existingPatient = await db.query('SELECT id FROM patients WHERE id = $1', [patientId]);
            if (existingPatient.rows.length === 0) {
                await db.query(`
                    INSERT INTO patients (id, name, age, gender) 
                    VALUES ($1, $2, $3, $4)
                    ON CONFLICT (id) DO NOTHING
                `, [patientId, `Patient ${patientId}`, 30, 'male']);
            }
        }

        // Then, create the bundles
        const bundleIds = [...new Set(conditionResources.map(r => r.bundle_id))];
        for (const bundleId of bundleIds) {
            const patientId = conditionResources.find(r => r.bundle_id === bundleId).patient_id;
            await db.query(`
                INSERT INTO fhir_bundles (id, patient_id, encounter_id, bundle_type, status, timestamp, bundle_data, total_resources, dual_coded_resources)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
                ON CONFLICT (id) DO NOTHING
            `, [
                bundleId,
                patientId,
                `encounter-${patientId}`,
                'collection',
                'success',
                new Date().toISOString(),
                JSON.stringify({ resourceType: 'Bundle', type: 'collection' }),
                0,
                0
            ]);
        }

        // Insert the resources
        for (let i = 0; i < conditionResources.length; i++) {
            const resource = conditionResources[i];
            const resourceId = `resource-${i + 20}`; // Start from 20 to avoid conflicts with existing IDs
            
            await db.query(`
                INSERT INTO fhir_resources (id, bundle_id, resource_type, resource_data, patient_id, has_dual_coding, created_at)
                VALUES ($1, $2, $3, $4, $5, $6, NOW())
                ON CONFLICT (id) DO NOTHING
            `, [
                resourceId,
                resource.bundle_id,
                resource.resource_type,
                JSON.stringify(resource.resource_data),
                resource.patient_id,
                resource.has_dual_coding
            ]);
        }

        console.log("✅ Successfully seeded dual coding resources!");
        
        // Verify the data
        const stats = await db.query(`
            SELECT 
                resource_type,
                COUNT(*) as count,
                SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END) as dual_coded
            FROM fhir_resources 
            GROUP BY resource_type
            ORDER BY COUNT(*) DESC
        `);
        
        console.log("📊 Resource type distribution:");
        stats.rows.forEach(row => {
            console.log(`  ${row.resource_type}: ${row.count} total, ${row.dual_coded} dual-coded`);
        });

        const dualCodingStats = await db.query(`
            SELECT 
                COUNT(*)::int AS totalResources,
                SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dualCodedResources,
                ROUND(
                    (SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::numeric / COUNT(*)) * 100, 
                    2
                ) AS dualCodingPercentage
            FROM fhir_resources
        `);
        
        console.log("🔗 Dual coding statistics:");
        console.log(`  Total Resources: ${dualCodingStats.rows[0].totalresources}`);
        console.log(`  Dual Coded: ${dualCodingStats.rows[0].dualcodedresources}`);
        console.log(`  Percentage: ${dualCodingStats.rows[0].dualcodingpercentage}%`);

    } catch (error) {
        console.error("❌ Error seeding dual coding resources:", error);
    } finally {
        process.exit(0);
    }
}

seedDualCodingResources();
