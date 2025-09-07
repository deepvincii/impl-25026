const fhirBundleUpload = (req, res) => {
    try {
        const bundle = req.body;

        if (!bundle || bundle.resourceType !== "Bundle") {
            return res
                .status(400)
                .json({ message: "Invalid FHIR Bundle provided." });
        }

        console.log("Received FHIR Bundle:", JSON.stringify(bundle, null, 2));

        const consentResource = bundle.entry?.find(
            (entry) =>
                entry.resource && entry.resource.resourceType === "Consent"
        )?.resource;

        const processedProblemResources = bundle.entry
            ?.filter(
                (entry) =>
                    entry.resource &&
                    entry.resource.resourceType === "Condition"
            )
            .map((entry) => {
                const resource = entry.resource;
                // Ensure meta object exists
                if (!resource.meta) {
                    resource.meta = {};
                }
                // Set or update versionId and lastUpdated
                resource.meta.versionId = Date.now().toString(); // Simple version ID for prototype
                resource.meta.lastUpdated = new Date().toISOString();

                if (consentResource) {
                    if (!resource.security) {
                        resource.security = [];
                    }
                    resource.security.push({
                        system: "http://example.org/fhir/Consent",
                        code: consentResource.id,
                    });
                }

                return resource;
            });

        if (processedProblemResources && processedProblemResources.length > 0) {
            console.log(
                `Found and processed ${processedProblemResources.length} Condition resources.`
            );
            // In a real application, you would now persist these processed resources.
            // For this prototype, we've just modified them in memory.
        }

        res.status(200).json({
            message: "FHIR Bundle received and processed successfully.",
            bundleId: bundle.id,
            processedResourcesCount: processedProblemResources
                ? processedProblemResources.length
                : 0,
        });
    } catch (error) {
        console.error("Error processing FHIR Bundle:", error);
        res.status(500).json({
            message: "Internal server error",
            error: error.message,
        });
    }
};

module.exports = fhirBundleUpload;
