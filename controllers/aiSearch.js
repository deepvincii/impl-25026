const { AISearchService } = require("../services/aiService");
const fs = require("fs");
const path = require("path");
const csv = require("csv-parser");

// Lazy-load NAMASTE dictionary for enrichment of AI results
let namasteDict = null;
async function loadNamasteDictOnce() {
    if (namasteDict) return namasteDict;
    namasteDict = new Map();
    const filePath = path.join(__dirname, "../data/NAMASTE.csv");
    try {
        await new Promise((resolve, reject) => {
            fs.createReadStream(filePath)
                .pipe(csv({ skip_empty_lines: true }))
                .on("data", (row) => {
                    const code = row.NamasteCode || row.code || row.ID;
                    const display = row.DisplayName || row.display || row.Name;
                    const definition =
                        row.Definition ||
                        row.definition ||
                        row.Description ||
                        row["Definition (English)"] ||
                        row["definition (english)"] ||
                        undefined;
                    if (code) {
                        namasteDict.set(String(code), { display, definition });
                    }
                })
                .on("end", resolve)
                .on("error", reject);
        });
    } catch (e) {
        // fail soft; enrichment just won't happen
    }
    return namasteDict;
}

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

        // Enrich with NAMASTE definition if possible
        const dict = await loadNamasteDictOnce();
        const enriched = Array.isArray(results)
            ? results.map((r) => {
                  const code = r.code || r.NamasteCode || r.id;
                  if (code && dict && dict.has(String(code))) {
                      const meta = dict.get(String(code));
                      return {
                          ...r,
                          display: r.display || r.text || r.title || meta.display,
                          definition: r.definition || r.description || r.snippet || meta.definition,
                      };
                  }
                  return r;
              })
            : results;

        return res.status(200).json({ success: true, results: enriched });
    } catch (error) {
        console.error("Error in AI Search Controller:", error);
        return res
            .status(500)
            .json({ error: "An internal server error occurred." });
    }
}

module.exports = { aiSearch };
