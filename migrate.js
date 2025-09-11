#!/usr/bin/env node


const { Pool } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://localhost:5432/namaste_db',
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
});

async function createTables() {
    const client = await pool.connect();
    try {
        console.log('Creating database tables...');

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

        console.log('✅ Database tables created successfully');
    } catch (err) {
        console.error(err);
        throw err;
    } finally {
        client.release();
    }
}

async function migrateFromSQLite() {
    const sqliteDbPath = path.join(__dirname, 'namaste.db');
    
    if (!fs.existsSync(sqliteDbPath)) {
        console.log('No SQLite database found, skipping migration');
        return;
    }

    console.log('📦 SQLite database found, migration not implemented yet');
    console.log('   You can manually export data from SQLite and import to PostgreSQL');
    console.log('   Or start fresh with the new PostgreSQL database');
}

async function testConnection() {
    const client = await pool.connect();
    try {
        const result = await client.query('SELECT NOW()');
        console.log('✅ Database connection successful:', result.rows[0].now);
    } catch (err) {
        console.error('❌ Database connection failed:', err.message);
        throw err;
    } finally {
        client.release();
    }
}

async function main() {
    try {
        console.log('🚀 Starting database migration...');
        
        await testConnection();
        await createTables();
        await migrateFromSQLite();
        
        console.log('🎉 Migration completed successfully!');
        console.log('');
        console.log('Next steps:');
        console.log('1. Update your .env file with the correct DATABASE_URL');
        console.log('2. Install dependencies: pnpm install');
        console.log('3. Start your application: pnpm start');
        
    } catch (error) {
        console.error('💥 Migration failed:', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

if (require.main === module) {
    main();
}

module.exports = { createTables, testConnection };
