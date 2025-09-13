const db = require("../database.js");

async function getStatsSummary(req, res) {
    try {
        // Basic KPIs from existing tables - with error handling
        let patientsRes, conditionsRes, bundlesRes, resourcesRes;
        
        try {
            patientsRes = await db.query(`SELECT COUNT(*)::int AS count FROM patients`);
        } catch (err) {
            console.log("Patients table not found, using default");
            patientsRes = { rows: [{ count: 0 }] };
        }
        
        try {
            conditionsRes = await db.query(`SELECT COUNT(*)::int AS count FROM problem_lists`);
        } catch (err) {
            console.log("Problem_lists table not found, using default");
            conditionsRes = { rows: [{ count: 0 }] };
        }
        
        try {
            bundlesRes = await db.query(`SELECT COUNT(*)::int AS count FROM fhir_bundles`);
        } catch (err) {
            console.log("Fhir_bundles table not found, using default");
            bundlesRes = { rows: [{ count: 0 }] };
        }
        
        try {
            resourcesRes = await db.query(`SELECT COUNT(*)::int AS count FROM fhir_resources`);
        } catch (err) {
            console.log("Fhir_resources table not found, using default");
            resourcesRes = { rows: [{ count: 0 }] };
        }

        // Top 5 conditions from problem_lists
        let topConditions;
        try {
            topConditions = await db.query(`
                SELECT 
                    CASE 
                        WHEN problem LIKE '%"display"%' THEN 
                            COALESCE(
                                (problem::json->'condition'->>'display'),
                                (problem::json->'source'->'namaste'->>'display'),
                                problem
                            )
                        ELSE problem
                    END AS name,
                    COUNT(*)::int AS count
                FROM problem_lists 
                WHERE problem IS NOT NULL AND problem != ''
                GROUP BY 1
                ORDER BY COUNT(*) DESC
                LIMIT 5
            `);
        } catch (err) {
            console.log("Problem_lists query failed, using default");
            topConditions = { rows: [] };
        }

        // Monthly trends (last 6 months)
        let monthlyTrends;
        try {
            monthlyTrends = await db.query(`
                SELECT 
                    DATE_TRUNC('month', created_at) AS month,
                    COUNT(*)::int AS count
                FROM problem_lists 
                WHERE created_at >= NOW() - INTERVAL '6 months'
                GROUP BY 1
                ORDER BY month DESC
            `);
        } catch (err) {
            console.log("Monthly trends query failed, using default");
            monthlyTrends = { rows: [] };
        }

        // Bundle status breakdown
        let bundleStats;
        try {
            bundleStats = await db.query(`
                SELECT 
                    status,
                    COUNT(*)::int AS count
                FROM fhir_bundles 
                GROUP BY status
            `);
        } catch (err) {
            console.log("Bundle stats query failed, using default");
            bundleStats = { rows: [] };
        }

        // Gender distribution
        let genderStats;
        try {
            genderStats = await db.query(`
                SELECT 
                    COALESCE(gender, 'Unknown') AS gender,
                    COUNT(*)::int AS count
                FROM patients 
                GROUP BY gender
            `);
        } catch (err) {
            console.log("Gender stats query failed, using default");
            genderStats = { rows: [] };
        }

        // Dual coding statistics
        let dualCodingStats;
        try {
            dualCodingStats = await db.query(`
                SELECT 
                    COUNT(*)::int AS totalResources,
                    SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dualCodedResources,
                    CAST(
                        (SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::float / COUNT(*)) * 100 AS DECIMAL(5,2)
                    ) AS dualCodingPercentage
                FROM fhir_resources
            `);
        } catch (err) {
            console.log("Dual coding stats query failed, using default");
            dualCodingStats = { rows: [{ totalResources: 0, dualCodedResources: 0, dualCodingPercentage: 0 }] };
        }

        // Resource type breakdown
        let resourceTypeStats;
        try {
            resourceTypeStats = await db.query(`
                SELECT 
                    resource_type,
                    COUNT(*)::int AS count,
                    SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dual_coded
                FROM fhir_resources 
                GROUP BY resource_type
                ORDER BY COUNT(*) DESC
            `);
        } catch (err) {
            console.log("Resource type stats query failed, using default");
            resourceTypeStats = { rows: [] };
        }

        // NEW: Enhanced insights and wow factor metrics - with error handling
        // Daily activity trends (last 30 days)
        let dailyActivity;
        try {
            dailyActivity = await db.query(`
                SELECT 
                    DATE(created_at) AS date,
                    COUNT(*)::int AS bundles_created,
                    SUM(total_resources)::int AS resources_created,
                    SUM(dual_coded_resources)::int AS dual_coded_created
                FROM fhir_bundles 
                WHERE created_at >= NOW() - INTERVAL '30 days'
                GROUP BY DATE(created_at)
                ORDER BY date DESC
            `);
        } catch (err) {
            console.log("Daily activity query failed, using default");
            dailyActivity = { rows: [] };
        }

        // Age distribution insights
        let ageDistribution;
        try {
            ageDistribution = await db.query(`
                SELECT 
                    CASE 
                        WHEN age < 18 THEN 'Pediatric (0-17)'
                        WHEN age BETWEEN 18 AND 35 THEN 'Young Adult (18-35)'
                        WHEN age BETWEEN 36 AND 55 THEN 'Middle Age (36-55)'
                        WHEN age BETWEEN 56 AND 75 THEN 'Senior (56-75)'
                        WHEN age > 75 THEN 'Elderly (75+)'
                        ELSE 'Unknown'
                    END AS age_group,
                    COUNT(*)::int AS count,
                    ROUND(AVG(age), 1) AS avg_age
                FROM patients 
                WHERE age IS NOT NULL
                GROUP BY 1
                ORDER BY 
                    CASE 
                        WHEN age_group = 'Pediatric (0-17)' THEN 1
                        WHEN age_group = 'Young Adult (18-35)' THEN 2
                        WHEN age_group = 'Middle Age (36-55)' THEN 3
                        WHEN age_group = 'Senior (56-75)' THEN 4
                        WHEN age_group = 'Elderly (75+)' THEN 5
                        ELSE 6
                    END
            `);
        } catch (err) {
            console.log("Age distribution query failed, using default");
            ageDistribution = { rows: [] };
        }

        // Bundle processing efficiency
        let bundleEfficiency;
        try {
            bundleEfficiency = await db.query(`
                SELECT 
                    AVG(total_resources)::decimal(5,2) AS avg_resources_per_bundle,
                    AVG(dual_coded_resources)::decimal(5,2) AS avg_dual_coded_per_bundle,
                    MAX(total_resources)::int AS max_resources_in_bundle,
                    MIN(total_resources)::int AS min_resources_in_bundle,
                    COUNT(CASE WHEN status = 'success' THEN 1 END)::int AS successful_bundles,
                    COUNT(CASE WHEN status = 'error' THEN 1 END)::int AS failed_bundles,
                    ROUND(
                        (COUNT(CASE WHEN status = 'success' THEN 1 END)::float / COUNT(*)) * 100, 2
                    ) AS success_rate
                FROM fhir_bundles
            `);
        } catch (err) {
            console.log("Bundle efficiency query failed, using default");
            bundleEfficiency = { rows: [{ avg_resources_per_bundle: 0, avg_dual_coded_per_bundle: 0, max_resources_in_bundle: 0, min_resources_in_bundle: 0, successful_bundles: 0, failed_bundles: 0, success_rate: 0 }] };
        }

        // Peak activity hours
        let peakHours;
        try {
            peakHours = await db.query(`
                SELECT 
                    EXTRACT(hour FROM created_at) AS hour,
                    COUNT(*)::int AS activity_count
                FROM fhir_bundles 
                WHERE created_at >= NOW() - INTERVAL '7 days'
                GROUP BY EXTRACT(hour FROM created_at)
                ORDER BY activity_count DESC
                LIMIT 5
            `);
        } catch (err) {
            console.log("Peak hours query failed, using default");
            peakHours = { rows: [] };
        }

        // Resource complexity analysis
        let resourceComplexity;
        try {
            resourceComplexity = await db.query(`
                SELECT 
                    resource_type,
                    COUNT(*)::int AS total_count,
                    SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dual_coded_count,
                    ROUND(
                        (SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::float / COUNT(*)) * 100, 2
                    ) AS dual_coding_rate,
                    ROUND(AVG(
                        CASE 
                            WHEN resource_data->>'code' IS NOT NULL THEN 
                                jsonb_array_length(COALESCE(resource_data->'code'->'coding', '[]'::jsonb))
                            ELSE 0 
                        END
                    ), 2) AS avg_codings_per_resource
                FROM fhir_resources 
                GROUP BY resource_type
                ORDER BY total_count DESC
            `);
        } catch (err) {
            console.log("Resource complexity query failed, using default");
            resourceComplexity = { rows: [] };
        }

        // Translation success metrics
        let translationMetrics;
        try {
            translationMetrics = await db.query(`
                SELECT 
                    COUNT(DISTINCT patient_id)::int AS patients_with_translations,
                    COUNT(*)::int AS total_translations,
                    COUNT(CASE WHEN has_dual_coding THEN 1 END)::int AS successful_translations,
                    ROUND(
                        (COUNT(CASE WHEN has_dual_coding THEN 1 END)::float / COUNT(*)) * 100, 2
                    ) AS translation_success_rate
                FROM fhir_resources 
                WHERE resource_type = 'Condition'
            `);
        } catch (err) {
            console.log("Translation metrics query failed, using default");
            translationMetrics = { rows: [{ patients_with_translations: 0, total_translations: 0, successful_translations: 0, translation_success_rate: 0 }] };
        }

        // Calculate derived insights
        const totalPatients = patientsRes.rows[0]?.count || 0;
        const totalConditions = conditionsRes.rows[0]?.count || 0;
        const totalBundles = bundlesRes.rows[0]?.count || 0;
        const totalResources = resourcesRes.rows[0]?.count || 0;
        const dualCodingData = dualCodingStats.rows[0] || { totalResources: 0, dualCodedResources: 0, dualCodingPercentage: 0 };
        const bundleEfficiencyData = bundleEfficiency.rows[0] || { success_rate: 0, avg_resources_per_bundle: 0 };
        const translationData = translationMetrics.rows[0] || { translation_success_rate: 0 };

        // Calculate wow factor metrics
        const insights = {
            dataQuality: {
                dualCodingRate: dualCodingData.dualCodingPercentage,
                translationSuccessRate: translationData.translation_success_rate,
                bundleSuccessRate: bundleEfficiencyData.success_rate,
                avgResourcesPerBundle: bundleEfficiencyData.avg_resources_per_bundle
            },
            systemEfficiency: {
                patientsPerDay: totalPatients > 0 ? Math.round(totalPatients / 30) : 0,
                conditionsPerPatient: totalPatients > 0 ? Math.round((totalConditions / totalPatients) * 10) / 10 : 0,
                resourcesPerBundle: totalBundles > 0 ? Math.round((totalResources / totalBundles) * 10) / 10 : 0,
                dualCodingEfficiency: dualCodingData.dualCodedResources > 0 ? 
                    Math.round((dualCodingData.dualCodedResources / totalResources) * 100) : 0
            },
            growthMetrics: {
                totalDataPoints: totalPatients + totalConditions + totalBundles + totalResources,
                dataDensity: totalPatients > 0 ? Math.round((totalResources / totalPatients) * 10) / 10 : 0,
                systemMaturity: Math.min(100, Math.round((dualCodingData.dualCodingPercentage + bundleEfficiencyData.success_rate) / 2))
            }
        };

        res.json({
            kpis: {
                totalPatients,
                totalConditions,
                totalBundles,
                totalResources,
            },
            dualCoding: dualCodingData,
            topConditions: topConditions.rows || [],
            monthlyTrends: monthlyTrends.rows || [],
            bundleStats: bundleStats.rows || [],
            genderStats: genderStats.rows || [],
            resourceTypeStats: resourceTypeStats.rows || [],
            // NEW: Enhanced data for visualizations
            dailyActivity: dailyActivity.rows || [],
            ageDistribution: ageDistribution.rows || [],
            bundleEfficiency: bundleEfficiencyData,
            peakHours: peakHours.rows || [],
            resourceComplexity: resourceComplexity.rows || [],
            translationMetrics: translationData,
            insights: insights
        });
    } catch (error) {
        console.error("Error fetching statistics:", error);
        res.status(500).json({ error: "Failed to fetch statistics" });
    }
}

module.exports = { getStatsSummary };