const { randomUUID } = require('crypto');

const consents = {}; // In-memory storage for consents

const createConsent = (req, res) => {
    try {
        const consent = req.body;
        const id = randomUUID();
        consent.id = id;
        consents[id] = consent;

        res.status(201).json(consent);
    } catch (error) {
        console.error("Error creating consent:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

const getConsent = (req, res) => {
    try {
        const { id } = req.params;
        const consent = consents[id];

        if (!consent) {
            return res.status(404).json({ message: "Consent not found." });
        }

        res.status(200).json(consent);
    } catch (error) {
        console.error("Error retrieving consent:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

module.exports = { createConsent, getConsent };
