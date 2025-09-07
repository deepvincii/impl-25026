#!/usr/bin/env node
const { randomUUID } = require('crypto');
const axios = require('axios');

const API_URL = 'http://localhost:3001';

async function main() {
    const inquirer = await import('inquirer');
    console.log('Welcome to the NAMASTE CLI!');

    while (true) {
        const { action } = await inquirer.default.prompt([
            {
                type: 'list',
                name: 'action',
                message: 'What would you like to do?',
                choices: [
                    'Search for a NAMASTE term',
                    'Translate a NAMASTE code to ICD-11',
                    'Construct a FHIR ProblemList entry',
                    'Exit',
                ],
            },
        ]);

        switch (action) {
            case 'Search for a NAMASTE term':
                await searchNamasteTerm();
                break;
            case 'Translate a NAMASTE code to ICD-11':
                await translateNamasteToIcd();
                break;
            case 'Construct a FHIR ProblemList entry':
                await constructProblemList();
                break;
            case 'Exit':
                console.log('Goodbye!');
                process.exit(0);
        }
        console.log('\n'); // Add a newline for better readability between actions
    }
}

async function searchNamasteTerm() {
    const inquirer = await import('inquirer');
    const { term } = await inquirer.default.prompt([
        {
            type: 'input',
            name: 'term',
            message: 'Enter the term to search for:',
        },
    ]);

    try {
        const response = await axios.get(`${API_URL}/fhir/ValueSet/$expansion?filter=${term}`);
        const results = response.data.expansion.contains;

        if (results.length === 0) {
            console.log('No results found.');
        } else {
            console.log('Search results:');
            results.forEach((result) => {
                console.log(`  Code: ${result.code}, Display: ${result.display}`);
            });
        }
    } catch (error) {
        console.error('Error searching for NAMASTE term:', error.message);
    }
}

async function translateNamasteToIcd() {
    const inquirer = await import('inquirer');
    const { code } = await inquirer.default.prompt([
        {
            type: 'input',
            name: 'code',
            message: 'Enter the NAMASTE code to translate:',
        },
    ]);

    try {
        const response = await axios.post(`${API_URL}/fhir/ConceptMap/$translate`, {
            source: 'http://namaste-health.org/fhir/ValueSet/NAMASTE',
            target: 'http://hl7.org/fhir/sid/icd-11',
            code,
        });

        const result = response.data.parameter.find((p) => p.name === 'match');

        if (result) {
            const concept = result.part.find((p) => p.name === 'concept');
            if (concept && concept.valueCoding) {
                const translatedCode = concept.valueCoding;
            console.log('Translated ICD-11 code:');
            console.log(`  Code: ${translatedCode.code}, Display: ${translatedCode.display}`);
        } else {
            console.log('No translation found for the given code.');
        }
    } catch (error) {
        console.error('Error translating NAMASTE code:', error.message);
    }
}

async function constructProblemList() {
    const inquirer = await import('inquirer');
    const { code, display } = await inquirer.default.prompt([
        {
            type: 'input',
            name: 'code',
            message: 'Enter the NAMASTE code for the condition:',
        },
        {
            type: 'input',
            name: 'display',
            message: 'Enter the display name for the condition:',
        },
    ]);

    const now = new Date().toISOString();

    const condition = {
        resourceType: 'Condition',
        clinicalStatus: {
            coding: [
                {
                    system: 'http://terminology.hl7.org/CodeSystem/condition-clinical',
                    code: 'active',
                    display: 'Active',
                },
            ],
        },
        verificationStatus: {
            coding: [
                {
                    system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status',
                    code: 'confirmed',
                    display: 'Confirmed',
                },
            ],
        },
        category: [
            {
                coding: [
                    {
                        system: 'http://terminology.hl7.org/CodeSystem/condition-category',
                        code: 'problem-list-item',
                        display: 'Problem List Item',
                    },
                ],
            },
        ],
        code: {
            text: display,
            coding: [
                {
                    system: 'https://example.org/fhir/CodeSystem/namaste',
                    code,
                    display,
                },
            ],
        },
        subject: {
            reference: 'urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8',
        },
        encounter: {
            reference: 'urn:uuid:f4d3e2c1-b0a9-4f8e-8d7c-6b5a4d3e2c1b',
        },
        recordedDate: now,
    };

    const bundle = {
        resourceType: 'Bundle',
        type: 'transaction',
        entry: [
            {
                fullUrl: 'urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8',
                resource: {
                    resourceType: 'Patient',
                    id: 'example-patient',
                    name: [{ family: 'Doe', given: ['John'] }],
                    gender: 'male',
                    birthDate: '1980-01-01',
                },
                request: {
                    method: 'POST',
                    url: 'Patient',
                },
            },
            {
                fullUrl: 'urn:uuid:f4d3e2c1-b0a9-4f8e-8d7c-6b5a4d3e2c1b',
                resource: {
                    resourceType: 'Encounter',
                    status: 'finished',
                    class: {
                        system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
                        code: 'AMB',
                        display: 'ambulatory',
                    },
                    subject: {
                        reference: 'urn:uuid:8c3dce74-c7a4-4b59-8e3d-b4a9a5e8b3c8',
                    },
                    period: {
                        start: now,
                        end: now,
                    },
                },
                request: {
                    method: 'POST',
                    url: 'Encounter',
                },
            },
            {
                fullUrl: `urn:uuid:${randomUUID()}`,
                resource: condition,
                request: {
                    method: 'POST',
                    url: 'Condition',
                },
            },
        ],
    };

    try {
        const response = await axios.post(`${API_URL}/fhir/bundle`, bundle, {
            headers: {
                'Content-Type': 'application/json',
                'x-abha-id': 'cli-user',
                'x-purpose-of-use': 'CLI',
                Authorization: 'Bearer mock-abha-token-valid',
            },
        });
        console.log('Successfully created FHIR ProblemList entry:');
        console.log(JSON.stringify(response.data, null, 2));
    } catch (error) {
        console.error('Error creating FHIR ProblemList entry:', error.message);
    }
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
