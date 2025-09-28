const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/namaste_db',
    ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('neon.tech') 
        ? { rejectUnauthorized: false } 
        : process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: process.env.NODE_ENV === 'production' ? 10 : 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 30000, // Increased from 2000 to 30000 (30 seconds)
    statement_timeout: 30000,
    query_timeout: 30000,
    // Additional Neon-specific settings
    keepAlive: true,
    keepAliveInitialDelayMillis: 0,
});

pool.on('connect', () => {
    console.log('Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('Unexpected error on idle client', err);
    process.exit(-1);
});
const initializeDatabase = async () => {
    const client = await pool.connect();
    try {
        await client.query(`
            CREATE TABLE IF NOT EXISTS patients (
                id SERIAL PRIMARY KEY,
                name TEXT NOT NULL,
                age INTEGER,
                gender TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS problem_lists (
                id SERIAL PRIMARY KEY,
                patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
                problem TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS fhir_bundles (
                id TEXT PRIMARY KEY,
                patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
                encounter_id TEXT,
                bundle_type TEXT NOT NULL,
                status TEXT DEFAULT 'success',
                timestamp TEXT NOT NULL,
                bundle_data JSONB NOT NULL,
                total_resources INTEGER DEFAULT 0,
                dual_coded_resources INTEGER DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await client.query(`
            CREATE TABLE IF NOT EXISTS fhir_resources (
                id TEXT PRIMARY KEY,
                bundle_id TEXT REFERENCES fhir_bundles(id) ON DELETE CASCADE,
                resource_type TEXT NOT NULL,
                resource_data JSONB NOT NULL,
                patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
                has_dual_coding BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_fhir_bundles_patient_id ON fhir_bundles(patient_id);
        `);
        
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_fhir_bundles_created_at ON fhir_bundles(created_at);
        `);
        
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_fhir_resources_bundle_id ON fhir_resources(bundle_id);
        `);
        
        await client.query(`
            CREATE INDEX IF NOT EXISTS idx_fhir_resources_patient_id ON fhir_resources(patient_id);
        `);

        console.log('Database tables initialized successfully');
    } catch (err) {
        console.error('Error initializing database:', err);
        throw err;
    } finally {
        client.release();
    }
};

initializeDatabase().catch(console.error);
const db = {
    async query(text, params) {
        const client = await pool.connect();
        try {
            const result = await client.query(text, params);
            return result;
        } catch (err) {
            console.error('Database query error:', err);
            throw err;
        } finally {
            client.release();
        }
    },

    async transaction(callback) {
        const client = await pool.connect();
        try {
            await client.query('BEGIN');
            const result = await callback(client);
            await client.query('COMMIT');
            return result;
        } catch (err) {
            await client.query('ROLLBACK');
            throw err;
        } finally {
            client.release();
        }
    },

    async getClient() {
        return await pool.connect();
    }
};

module.exports = db;