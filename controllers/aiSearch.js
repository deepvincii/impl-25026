const { AISearchService } = require("../services/aiService");

async function aiSearch(req, res) {
    try {
        const { message, topK } = req.body;

        if (!message) {
            return res
                .status(400)
                .json({ error: "Search message is required." });
        }

        const aiService = await AISearchService.getInstance();

        const results = await aiService.search(message, topK || 3);

        console.log(results);

        // Introduce 400ms delay
        await new Promise((resolve) => setTimeout(resolve, 400));

        return res.status(200).json({
            success: true,
            results: JSON.stringify(results),
        });
    } catch (error) {
        console.error("Error in AI Search Controller:", error);
        return res
            .status(500)
            .json({ error: "An internal server error occurred." });
    }
}

module.exports = { aiSearch };
