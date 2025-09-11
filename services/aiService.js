// Dynamic import for ES module
let pipeline;
const fs = require("fs");
const { parse } = require("csv-parse/sync");

function cosineSimilarity(v1, v2) {
    let dotProduct = 0;
    let v1Magnitude = 0;
    let v2Magnitude = 0;

    for (let i = 0; i < v1.length; i++) {
        dotProduct += v1[i] * v2[i];
        v1Magnitude += v1[i] * v1[i];
        v2Magnitude += v2[i] * v2[i];
    }

    v1Magnitude = Math.sqrt(v1Magnitude);
    v2Magnitude = Math.sqrt(v2Magnitude);

    if (v1Magnitude === 0 || v2Magnitude === 0) {
        return 0;
    }

    return dotProduct / (v1Magnitude * v2Magnitude);
}

class AISearchService {
    static instance = null;
    model = null;
    database = [];
    isReady = false;

    static async getInstance() {
        if (this.instance === null) {
            this.instance = new AISearchService();
            await this.instance.initialize();
        }
        return this.instance;
    }

    async initialize() {
        this.isReady = false;
        console.log("Initializing AI Service: Loading embedding model...");

        // Dynamic import for ES module
        const { pipeline: pipelineImport } = await import("@xenova/transformers");
        pipeline = pipelineImport;

        this.model = await pipeline(
            "feature-extraction",
            "Xenova/bge-large-en-v1.5",
            { quantized: true }
        );

        console.log("Model loaded. Processing and embedding NAMASTE data...");
        const csvData = fs.readFileSync("./data/NAMASTE.csv", "utf8");
        const records = parse(csvData, {
            columns: true,
            skip_empty_lines: true,
            relax_column_count: true,
        });

        this.database = [];
        for (const record of records) {
            const textToEmbed = `System: ${record.System}, Name: ${record.DisplayName}, Definition: ${record.Definition}`;
            const embedding = await this.model(textToEmbed, {
                pooling: "mean",
                normalize: true,
            });

            this.database.push({
                ...record,
                embedding: Array.from(embedding.data), // yaha store vecs
            });
        }
        console.log(
            `AI Service ready. ${this.database.length} records embedded.`
        );
        this.isReady = true;
    }

    async reinitialize() {
        this.isReady = false;
        console.log("Reinitializing AI Service...");
        await this.initialize();
    }

    getStatus() {
        return { isReady: this.isReady };
    }

    async search(query, topK = 2) {
        if (!this.model) {
            throw new Error("AI Service not initialized!");
        }

        const queryEmbedding = await this.model(query, {
            pooling: "mean",
            normalize: true,
        });
        const queryVector = Array.from(queryEmbedding.data);

        const results = this.database.map((record) => {
            const confidence = cosineSimilarity(queryVector, record.embedding);
            const { embedding, ...rest } = record; // exclude embedding
            
            // Simple mapping type detection
            const mappingType = record.MappedICD11Code && record.MappedICD11Code.trim() !== '' 
                ? 'one-to-one' 
                : 'inferred';
            
            // Simple evidence
            const evidence = [];
            if (record.MappedICD11Code && record.MappedICD11Code.trim() !== '') {
                evidence.push({
                    type: 'direct_mapping',
                    content: `Direct mapping: ${record.NamasteCode} → ${record.MappedICD11Code}`,
                    source: 'NAMASTE_CSV'
                });
            }
            evidence.push({
                type: 'similarity_score',
                content: `Semantic similarity: ${(confidence * 100).toFixed(1)}%`,
                score: confidence,
                source: 'AI_INFERENCE'
            });
            
            // Simple explanation
            const explanation = mappingType === 'one-to-one' 
                ? `Direct mapping from NAMASTE CSV. High confidence (${(confidence * 100).toFixed(1)}%) based on exact code match.`
                : `AI-inferred mapping based on semantic similarity (${(confidence * 100).toFixed(1)}%). Requires clinical validation.`;
            
            return {
                confidence,
                mappingType,
                evidence,
                explanation,
                ...rest,
            };
        });

        results.sort((a, b) => b.confidence - a.confidence);
        return results.slice(0, topK);
    }


    async updateData(newData) {
        console.log("Updating AI Service with new data...");
        const records = parse(newData, {
            columns: true,
            skip_empty_lines: true,
            relax_column_count: true,
        });

        for (const record of records) {
            const textToEmbed = `System: ${record.System}, Name: ${record.DisplayName}, Definition: ${record.Definition}`;
            const embedding = await this.model(textToEmbed, {
                pooling: "mean",
                normalize: true,
            });

            this.database.push({
                ...record,
                embedding: Array.from(embedding.data),
            });
        }
        console.log(
            `AI Service updated. ${records.length} new records embedded.`
        );
    }
}

module.exports = { AISearchService };
