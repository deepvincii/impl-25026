const { AISearchService } = require("../services/aiService.js");

async function getStatus(req, res) {
    const aiService = await AISearchService.getInstance();
    const status = aiService.getStatus();
    res.status(200).json(status);
}

module.exports = { getStatus };
