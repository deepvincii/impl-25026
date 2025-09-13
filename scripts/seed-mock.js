#!/usr/bin/env node
/* Seed mock Indian patients and problem lists using NAMASTE.csv */
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const db = require('../database');

const INDIAN_FIRST_NAMES = [
  'Aarav','Vivaan','Aditya','Vihaan','Arjun','Sai','Reyansh','Ayaan','Krishna','Ishaan',
  'Kabir','Atharv','Rudra','Ananya','Aadhya','Diya','Ira','Anika','Myra','Sara',
  'Ishita','Saanvi','Aarohi','Navya','Pari','Aisha','Kiara','Aanya','Dev','Rohan',
  'Neil','Aryan','Yash','Kunal','Rahul','Riya','Nisha','Pooja','Tanvi','Nikita'
];

const INDIAN_STATES = [
  'Maharashtra','Uttar Pradesh','Karnataka','Gujarat','Tamil Nadu','West Bengal','Rajasthan',
  'Madhya Pradesh','Bihar','Telangana','Kerala','Delhi','Punjab','Haryana','Odisha',
  'Chhattisgarh','Assam','Jharkhand','Uttarakhand','Himachal Pradesh','Goa'
];

function randItem(arr) { return arr[Math.floor(Math.random()*arr.length)]; }
function randInt(min, max) { return Math.floor(Math.random()*(max-min+1))+min; }

async function readNamasteCsv() {
  const file = path.join(__dirname, '..', 'data', 'NAMASTE.csv');
  if (!fs.existsSync(file)) throw new Error('NAMASTE.csv not found');
  return new Promise((resolve, reject) => {
    const rows = [];
    fs.createReadStream(file)
      .pipe(csv())
      .on('data', (row) => {
        // Expected headers: NamasteCode,DisplayName,System,Definition,MappedICD11Code,MappedICD11Display
        if (row.DisplayName) {
          rows.push({
            namasteCode: row.NamasteCode,
            namasteDisplay: row.DisplayName,
            icdCode: row.MappedICD11Code,
            icdDisplay: row.MappedICD11Display,
          });
        }
      })
      .on('end', () => resolve(rows))
      .on('error', reject);
  });
}

async function seed(countPatients = 500, maxProblemsPerPatient = 3) {
  const client = await db.getClient();
  try {
    const namaste = await readNamasteCsv();
    if (namaste.length === 0) throw new Error('No rows parsed from NAMASTE.csv');

    await client.query('BEGIN');
    for (let i = 0; i < countPatients; i++) {
      const name = randItem(INDIAN_FIRST_NAMES);
      const age = randInt(1, 85);
      const gender = Math.random() < 0.5 ? 'female' : 'male';
      const { rows: patientRows } = await client.query(
        `INSERT INTO patients(name, age, gender) VALUES ($1,$2,$3) RETURNING id`,
        [name, age, gender]
      );
      const patientId = patientRows[0].id;

      const problemsForThisPatient = randInt(1, maxProblemsPerPatient);
      for (let j = 0; j < problemsForThisPatient; j++) {
        const pick = randItem(namaste);
        const daysAgo = randInt(0, 180);
        const stateName = randItem(INDIAN_STATES);

        // Build problem JSON (string) matching frontend expectation
        const problemJson = {
          condition: {
            system: 'http://id.who.int/icd11/mms',
            code: pick.icdCode || '',
            display: pick.icdDisplay || pick.namasteDisplay || 'Unknown',
          },
          consent: {
            resourceType: 'Consent',
            scope: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/consentscope', code: '' }] },
            purpose: [{ system: 'http://terminology.hl7.org/CodeSystem/v3-ActReason', code: '' }],
            provision: { period: { start: '', end: '' } },
          },
          source: {
            namaste: { code: pick.namasteCode, display: pick.namasteDisplay },
          },
        };

        await client.query(
          `INSERT INTO problem_lists(patient_id, problem, state_name, created_at)
           VALUES ($1,$2,$3, NOW() - ($4 || ' days')::interval)`,
          [patientId, JSON.stringify(problemJson), stateName, daysAgo]
        );
      }
      if (i % 50 === 0) {
        console.log(`Inserted patients: ${i}/${countPatients}`);
      }
    }
    await client.query('COMMIT');
    console.log(`✅ Seed complete: ${countPatients} patients`);
  } catch (e) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', e.message);
    process.exit(1);
  } finally {
    client.release();
  }
}

(async () => {
  const arg = Number(process.argv[2]);
  const n = Number.isFinite(arg) ? arg : 500;
  await seed(n);
  process.exit(0);
})();


