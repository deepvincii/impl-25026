const db = require("../database.js");

async function getStatsSummary(req, res) {
    try {
        // Basic KPIs from existing tables
        const patientsRes = await db.query(`SELECT COUNT(*)::int AS count FROM patients`);
        const conditionsRes = await db.query(`SELECT COUNT(*)::int AS count FROM problem_lists`);
        const bundlesRes = await db.query(`SELECT COUNT(*)::int AS count FROM fhir_bundles`);
        const resourcesRes = await db.query(`SELECT COUNT(*)::int AS count FROM fhir_resources`);

        // Top 5 conditions from problem_lists
        const topConditions = await db.query(`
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

        // Monthly trends (last 6 months)
        const monthlyTrends = await db.query(`
            SELECT 
                DATE_TRUNC('month', created_at) AS month,
                COUNT(*)::int AS count
            FROM problem_lists 
            WHERE created_at >= NOW() - INTERVAL '6 months'
            GROUP BY 1
            ORDER BY month DESC
        `);

        // Bundle status breakdown
        const bundleStats = await db.query(`
            SELECT 
                status,
                COUNT(*)::int AS count
            FROM fhir_bundles 
            GROUP BY status
        `);

        // Gender distribution
        const genderStats = await db.query(`
            SELECT 
                COALESCE(gender, 'Unknown') AS gender,
                COUNT(*)::int AS count
            FROM patients 
            GROUP BY gender
        `);

        // Dual coding statistics
        const dualCodingStats = await db.query(`
            SELECT 
                COUNT(*)::int AS totalResources,
                SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dualCodedResources,
                CAST(
                    (SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::float / COUNT(*)) * 100 AS DECIMAL(5,2)
                ) AS dualCodingPercentage
            FROM fhir_resources
        `);

        // Resource type breakdown
        const resourceTypeStats = await db.query(`
            SELECT 
                resource_type,
                COUNT(*)::int AS count,
                SUM(CASE WHEN has_dual_coding THEN 1 ELSE 0 END)::int AS dual_coded
            FROM fhir_resources 
            GROUP BY resource_type
            ORDER BY COUNT(*) DESC
        `);

        res.json({
            kpis: {
                totalPatients: patientsRes.rows[0]?.count || 0,
                totalConditions: conditionsRes.rows[0]?.count || 0,
                totalBundles: bundlesRes.rows[0]?.count || 0,
                totalResources: resourcesRes.rows[0]?.count || 0,
            },
            dualCoding: dualCodingStats.rows[0] || {
                totalResources: 0,
                dualCodedResources: 0,
                dualCodingPercentage: 0
            },
            topConditions: topConditions.rows || [],
            monthlyTrends: monthlyTrends.rows || [],
            bundleStats: bundleStats.rows || [],
            genderStats: genderStats.rows || [],
            resourceTypeStats: resourceTypeStats.rows || [],
        });
    } catch (error) {
        console.error("Error fetching statistics:", error);
        res.status(500).json({ error: "Failed to fetch statistics" });
    }
}

module.exports = { getStatsSummary };