const { saveBundle } = require("./bundleController.js");

const fhirBundleUpload = (req, res) => {
    try {
        const bundle = req.body;

        if (!bundle || bundle.resourceType !== "Bundle") {
            return res
                .status(400)
                .json({ message: "Invalid FHIR Bundle provided." });
        }

        console.log("Received FHIR Bundle:", JSON.stringify(bundle, null, 2));

        // Process bundle with consent and versioning
        const consentResource = bundle.entry?.find(
            (entry) =>
                entry.resource && entry.resource.resourceType === "Consent"
        )?.resource;

        // Process Condition resources with metadata
        const processedBundle = {
            ...bundle,
            entry: bundle.entry?.map((entry) => {
                if (entry.resource?.resourceType === "Condition") {
                    const resource = { ...entry.resource };

                    // Ensure meta object exists
                    if (!resource.meta) {
                        resource.meta = {};
                    }

                    // Set or update versionId and lastUpdated
                    resource.meta.versionId = Date.now().toString();
                    resource.meta.lastUpdated = new Date().toISOString();

                    // Add consent security if available
                    if (consentResource) {
                        if (!resource.security) {
                            resource.security = [];
                        }
                        resource.security.push({
                            system: "http://example.org/fhir/Consent",
                            code: consentResource.id,
                        });
                    }

                    return {
                        ...entry,
                        resource,
                    };
                }
                return entry;
            }),
        };

        // Save the processed bundle using the bundle controller
        saveBundle({ body: processedBundle }, res);
    } catch (error) {
        console.error("Error processing FHIR Bundle:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

module.exports = fhirBundleUpload;
